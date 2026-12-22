import { ElectronAPI } from '@electron-toolkit/preload'
import type { DashboardData } from '../shared/football'

export interface AppAPI {
  sendTestNotification: () => Promise<void>
  getFootballData: () => Promise<DashboardData>
  refreshFootballData: () => Promise<DashboardData>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: AppAPI
  }
}
