import { app, shell, BrowserWindow, ipcMain, Tray, Menu, Notification, nativeImage } from 'electron'

import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import iconPng from '../../resources/icon.png?asset'
import iconIco from '../../resources/icon.ico?asset'
import type { AppSettings, SettingsPayload, TabId } from '../shared/football'
import { getDashboardData } from './services/footballService'
import { startScheduler, stopScheduler, triggerSchedulerCheck } from './services/schedulerService'
import { getSettings, updateSettings } from './services/settingsService'
import { getTournamentsData } from './services/tournamentsService'
import {
  checkForUpdates,
  downloadUpdate,
  getUpdateState,
  initUpdater,
  quitAndInstallUpdate,
  stopUpdater
} from './services/updaterService'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let isQuitting = false

const windowIconPath = process.platform === 'win32' ? iconIco : iconPng
const launchedAtStartup = process.argv.includes('--autostart')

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

function sendWindowsNotification(title: string, body: string, targetTab?: TabId): void {
  if (!Notification.isSupported()) return

  const notification = new Notification({
    title,
    body,
    icon: nativeImage.createFromPath(iconPng)
  })

  notification.on('click', () => {
    showMainWindow()
    if (targetTab && mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('app:navigate-tab', targetTab)
    }
  })

  notification.show()
}

function createTray(): void {
  const trayIcon = nativeImage.createFromPath(iconPng).resize({ width: 16, height: 16 })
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
          'Матч розпочнеться через 60 хвилин. Стартові склади вже доступні!',
          'next-match'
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
    icon: windowIconPath,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  if (process.platform === 'win32') {
    mainWindow.setIcon(windowIconPath)
  }

  mainWindow.on('ready-to-show', () => {
    if (!launchedAtStartup) {
      mainWindow?.show()
    }
  })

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

function prepareForUpdateInstall(): void {
  isQuitting = true
  stopScheduler()
  stopUpdater()
  if (tray && !tray.isDestroyed()) {
    tray.destroy()
    tray = null
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.barcatray.app')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ipcMain.handle('notifications:send-test', () => {
    sendWindowsNotification(
      'Barca Tray • Нагадування про матч',
      'ФК Барселона грає вже скоро. Натисни, щоб переглянути склади та прогноз.',
      'next-match'
    )
  })

  ipcMain.handle('football:get-data', () => getDashboardData(false))
  ipcMain.handle('football:refresh-data', () => getDashboardData(true))
  ipcMain.handle('tournaments:get-data', () => getTournamentsData(false))
  ipcMain.handle('tournaments:refresh-data', () => getTournamentsData(true))

  ipcMain.handle('settings:get', async (): Promise<SettingsPayload> => {
    const settings = await getSettings()
    return { settings, isPackaged: app.isPackaged }
  })

  ipcMain.handle(
    'settings:update',
    async (_, partial: Partial<AppSettings>): Promise<SettingsPayload> => {
      const settings = await updateSettings(partial)
      triggerSchedulerCheck()
      return { settings, isPackaged: app.isPackaged }
    }
  )

  ipcMain.handle('updater:get-state', () => getUpdateState())
  ipcMain.handle('updater:check', () => checkForUpdates())
  ipcMain.handle('updater:download', () => downloadUpdate())
  ipcMain.handle('updater:install', () => {
    quitAndInstallUpdate()
  })

  createWindow()
  createTray()

  initUpdater(() => mainWindow, prepareForUpdateInstall)

  startScheduler({
    onNotify: (title, body, targetTab) => {
      sendWindowsNotification(title, body, targetTab)
    },
    onDataUpdated: (data) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('football:data-updated', data)
      }
    }
  })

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
  stopScheduler()
  stopUpdater()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && isQuitting) {
    app.quit()
  }
})
