import { ElectronAPI } from '@electron-toolkit/preload'

export interface AppAPI {
  sendTestNotification: () => Promise<void>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: AppAPI
  }
}
