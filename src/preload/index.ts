import { contextBridge, ipcRenderer } from 'electron'
import type { IpcRendererEvent } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type {
  AppSettings,
  DashboardData,
  SettingsPayload,
  TabId,
  TournamentsPayload,
  UpdateState
} from '../shared/football'

const api = {
  sendTestNotification: (): Promise<void> => ipcRenderer.invoke('notifications:send-test'),
  getFootballData: (): Promise<DashboardData> => ipcRenderer.invoke('football:get-data'),
  refreshFootballData: (): Promise<DashboardData> => ipcRenderer.invoke('football:refresh-data'),
  getTournamentsData: (): Promise<TournamentsPayload> => ipcRenderer.invoke('tournaments:get-data'),
  refreshTournamentsData: (): Promise<TournamentsPayload> =>
    ipcRenderer.invoke('tournaments:refresh-data'),
  getSettings: (): Promise<SettingsPayload> => ipcRenderer.invoke('settings:get'),
  updateSettings: (partial: Partial<AppSettings>): Promise<SettingsPayload> =>
    ipcRenderer.invoke('settings:update', partial),
  getUpdateState: (): Promise<UpdateState> => ipcRenderer.invoke('updater:get-state'),
  checkForUpdates: (): Promise<UpdateState> => ipcRenderer.invoke('updater:check'),
  downloadUpdate: (): Promise<UpdateState> => ipcRenderer.invoke('updater:download'),
  installUpdate: (): Promise<void> => ipcRenderer.invoke('updater:install'),
  onNavigateTab: (callback: (tab: TabId) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, tab: TabId): void => {
      callback(tab)
    }
    ipcRenderer.on('app:navigate-tab', listener)
    return () => {
      ipcRenderer.removeListener('app:navigate-tab', listener)
    }
  },
  onDataUpdated: (callback: (data: DashboardData) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, data: DashboardData): void => {
      callback(data)
    }
    ipcRenderer.on('football:data-updated', listener)
    return () => {
      ipcRenderer.removeListener('football:data-updated', listener)
    }
  },
  onUpdateStatusChanged: (callback: (state: UpdateState) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, state: UpdateState): void => {
      callback(state)
    }
    ipcRenderer.on('updater:status-changed', listener)
    return () => {
      ipcRenderer.removeListener('updater:status-changed', listener)
    }
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
