import { app, BrowserWindow } from 'electron'
import { autoUpdater } from 'electron-updater'
import type { ProgressInfo, UpdateInfo } from 'electron-updater'
import type { UpdateState } from '../../shared/football'

const STARTUP_CHECK_DELAY_MS = 15_000

let currentState: UpdateState = {
  currentVersion: app.getVersion(),
  status: 'idle'
}

let getWindowRef: (() => BrowserWindow | null) | null = null
let onBeforeInstallRef: (() => void) | null = null
let startupCheckTimer: ReturnType<typeof setTimeout> | null = null
let isInitialized = false
let isSilentStartupCheck = false

function broadcastState(next: UpdateState): void {
  currentState = next
  const win = getWindowRef?.()
  if (win && !win.isDestroyed()) {
    win.webContents.send('updater:status-changed', currentState)
  }
}

export function getUpdateState(): UpdateState {
  return currentState
}

export function initUpdater(
  getWindow: () => BrowserWindow | null,
  onBeforeInstall: () => void
): void {
  getWindowRef = getWindow
  onBeforeInstallRef = onBeforeInstall

  if (isInitialized) return
  isInitialized = true

  currentState = {
    currentVersion: app.getVersion(),
    status: 'idle'
  }

  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => {
    if (isSilentStartupCheck) return
    broadcastState({
      currentVersion: app.getVersion(),
      status: 'checking'
    })
  })

  autoUpdater.on('update-available', (info: UpdateInfo) => {
    isSilentStartupCheck = false
    broadcastState({
      currentVersion: app.getVersion(),
      status: 'available',
      availableVersion: info.version
    })
  })

  autoUpdater.on('update-not-available', () => {
    const wasSilent = isSilentStartupCheck
    isSilentStartupCheck = false
    broadcastState({
      currentVersion: app.getVersion(),
      status: wasSilent ? 'idle' : 'not-available'
    })
  })

  autoUpdater.on('download-progress', (progress: ProgressInfo) => {
    broadcastState({
      currentVersion: app.getVersion(),
      status: 'downloading',
      availableVersion: currentState.availableVersion,
      downloadProgress: Math.max(0, Math.min(100, Math.round(progress.percent)))
    })
  })

  autoUpdater.on('update-downloaded', (info: UpdateInfo) => {
    broadcastState({
      currentVersion: app.getVersion(),
      status: 'downloaded',
      availableVersion: info.version,
      downloadProgress: 100
    })
  })

  autoUpdater.on('error', (error: Error) => {
    console.error('[updaterService] Auto-updater error:', error)
    if (isSilentStartupCheck) {
      isSilentStartupCheck = false
      return
    }
    broadcastState({
      currentVersion: app.getVersion(),
      status: 'error',
      availableVersion: currentState.availableVersion,
      errorMessage: 'Не вдалося перевірити оновлення'
    })
  })

  if (app.isPackaged) {
    startupCheckTimer = setTimeout(() => {
      startupCheckTimer = null
      isSilentStartupCheck = true
      void autoUpdater.checkForUpdates().catch((error: unknown) => {
        isSilentStartupCheck = false
        console.error('[updaterService] Startup update check skipped:', error)
      })
    }, STARTUP_CHECK_DELAY_MS)
  }
}

export function stopUpdater(): void {
  if (startupCheckTimer) {
    clearTimeout(startupCheckTimer)
    startupCheckTimer = null
  }
}

export async function checkForUpdates(): Promise<UpdateState> {
  if (!app.isPackaged) {
    const devState: UpdateState = {
      currentVersion: app.getVersion(),
      status: 'dev-mode'
    }
    broadcastState(devState)
    return devState
  }

  isSilentStartupCheck = false
  broadcastState({
    currentVersion: app.getVersion(),
    status: 'checking'
  })

  try {
    await autoUpdater.checkForUpdates()
  } catch (error) {
    console.error('[updaterService] Manual checkForUpdates failed:', error)
    broadcastState({
      currentVersion: app.getVersion(),
      status: 'error',
      errorMessage: 'Не вдалося перевірити оновлення'
    })
  }

  return currentState
}

export async function downloadUpdate(): Promise<UpdateState> {
  if (!app.isPackaged) {
    const devState: UpdateState = {
      currentVersion: app.getVersion(),
      status: 'dev-mode'
    }
    broadcastState(devState)
    return devState
  }

  if (currentState.status !== 'available' && currentState.status !== 'error') {
    return currentState
  }

  broadcastState({
    currentVersion: app.getVersion(),
    status: 'downloading',
    availableVersion: currentState.availableVersion,
    downloadProgress: 0
  })

  try {
    await autoUpdater.downloadUpdate()
  } catch (error) {
    console.error('[updaterService] downloadUpdate failed:', error)
    broadcastState({
      currentVersion: app.getVersion(),
      status: 'error',
      availableVersion: currentState.availableVersion,
      errorMessage: 'Не вдалося завантажити оновлення'
    })
  }

  return currentState
}

export function quitAndInstallUpdate(): void {
  if (!app.isPackaged) return
  onBeforeInstallRef?.()
  autoUpdater.quitAndInstall(true, true)
}
