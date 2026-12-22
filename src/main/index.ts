import { app, shell, BrowserWindow, ipcMain, Tray, Menu, Notification, nativeImage } from 'electron'

import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { getDashboardData } from './services/footballService'

// Keep global references to prevent GC from removing the tray icon
let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let isQuitting = false

const gotSingleInstanceLock = app.requestSingleInstanceLock()

if (!gotSingleInstanceLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    showMainWindow()
  })
}

function showMainWindow(): void {
  if (!mainWindow) return
  if (mainWindow.isMinimized()) {
    mainWindow.restore()
  }
  mainWindow.show()
  mainWindow.focus()
}

function sendWindowsNotification(title: string, body: string): void {
  if (!Notification.isSupported()) return

  const notification = new Notification({
    title,
    body,
    icon: nativeImage.createFromPath(icon)
  })

  notification.on('click', () => {
    showMainWindow()
  })

  notification.show()
}

function createTray(): void {
  const trayIcon = nativeImage.createFromPath(icon).resize({ width: 16, height: 16 })
  tray = new Tray(trayIcon)
  tray.setToolTip('Barca Tray')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Відкрити Barca Tray',
      click: () => showMainWindow()
    },
    {
      label: 'Тестове сповіщення',
      click: () =>
        sendWindowsNotification(
          'Барселона — Реал Мадрид',
          'Матч розпочнеться через 60 хвилин. Стартові склади вже доступні!'
        )
    },
    { type: 'separator' },
    {
      label: 'Вийти',
      click: () => {
        isQuitting = true
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)

  tray.on('click', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide()
    } else {
      showMainWindow()
    }
  })
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    title: 'Barca Tray',
    width: 960,
    height: 680,
    minWidth: 760,
    minHeight: 540,
    show: false,
    autoHideMenuBar: true,
    icon: nativeImage.createFromPath(icon),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  // Hide to tray instead of quitting when clicking the close button
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
    }
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  // Required on Windows for toast notifications to bind to this app
  electronApp.setAppUserModelId('com.barcatray.app')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ipcMain.handle('notifications:send-test', () => {
    sendWindowsNotification(
      'Barca Tray • Нагадування про матч',
      'FC Barcelona грає вже скоро. Натисни, щоб переглянути склади та прогноз.'
    )
  })

  ipcMain.handle('football:get-data', () => getDashboardData(false))
  ipcMain.handle('football:refresh-data', () => getDashboardData(true))

  createWindow()
  createTray()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    } else {
      showMainWindow()
    }
  })
})

app.on('before-quit', () => {
  isQuitting = true
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && isQuitting) {
    app.quit()
  }
})
