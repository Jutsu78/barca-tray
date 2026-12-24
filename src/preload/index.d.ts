import { ElectronAPI } from '@electron-toolkit/preload'
import type {
  AppSettings,
  DashboardData,
  SettingsPayload,
  TabId,
  TournamentsPayload
} from '../shared/football'

export interface AppAPI {
  sendTestNotification: () => Promise<void>
  getFootballData: () => Promise<DashboardData>
  refreshFootballData: () => Promise<DashboardData>
  getTournamentsData: () => Promise<TournamentsPayload>
  refreshTournamentsData: () => Promise<TournamentsPayload>
  getSettings: () => Promise<SettingsPayload>
  updateSettings: (partial: Partial<AppSettings>) => Promise<SettingsPayload>
  onNavigateTab: (callback: (tab: TabId) => void) => () => void
  onDataUpdated: (callback: (data: DashboardData) => void) => () => void
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: AppAPI
  }
}
