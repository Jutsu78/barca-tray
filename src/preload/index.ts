import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { DashboardData } from '../shared/football'

const api = {
  sendTestNotification: (): Promise<void> => ipcRenderer.invoke('notifications:send-test'),
  getFootballData: (): Promise<DashboardData> => ipcRenderer.invoke('football:get-data'),
  refreshFootballData: (): Promise<DashboardData> => ipcRenderer.invoke('football:refresh-data')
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
