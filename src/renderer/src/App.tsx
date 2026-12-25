import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Award,
  CalendarClock,
  HeartPulse,
  Loader2,
  RefreshCw,
  Settings,
  Trophy
} from 'lucide-react'
import { InjuriesTab } from './components/InjuriesTab'
import { LastMatchTab } from './components/LastMatchTab'
import { NextMatchTab } from './components/NextMatchTab'
import { SettingsTab } from './components/SettingsTab'
import { TournamentsTab } from './components/TournamentsTab'
import { UpdateWidget } from './components/UpdateWidget'
import type {
  AppSettings,
  DashboardData,
  TabId,
  TournamentsPayload,
  UpdateState
} from './types/football'

interface NavItem {
  id: TabId
  label: string
  icon: typeof CalendarClock
}

const NAV_ITEMS: NavItem[] = [
  { id: 'next-match', label: 'Наступний матч', icon: CalendarClock },
  { id: 'injuries', label: 'Травми', icon: HeartPulse },
  { id: 'last-match', label: 'Останній матч', icon: Trophy },
  { id: 'tournaments', label: 'Турніри', icon: Award },
  { id: 'settings', label: 'Налаштування', icon: Settings }
]

const DEFAULT_SETTINGS: AppSettings = {
  notifyBeforeMatch: true,
  reminderMinutesBefore: 60,
  notifyAfterMatch: true,
  launchAtStartup: false
}

const DEFAULT_UPDATE_STATE: UpdateState = {
  currentVersion: '1.1.0',
  status: 'idle'
}

function getStatusIndicator(
  data: DashboardData | null,
  isInitialLoading: boolean
): { label: string; dotClass: string } {
  if (isInitialLoading || !data) {
    return { label: 'Завантаження...', dotClass: 'bg-slate-400 animate-pulse' }
  }

  const { espn, transfermarkt } = data.sources
  if (espn === 'live' && transfermarkt === 'live') {
    return { label: 'Наживо', dotClass: 'bg-emerald-400' }
  }
  if (espn === 'cached' && transfermarkt === 'cached') {
    return { label: 'З кешу', dotClass: 'bg-[#EDBB00]' }
  }
  if (espn === 'error' && transfermarkt === 'error') {
    return { label: 'Помилка', dotClass: 'bg-rose-500' }
  }
  return { label: 'Часткові дані', dotClass: 'bg-amber-400' }
}

function formatUpdatedTime(iso: string | null): string | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('uk-UA', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

function App(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<TabId>('next-match')
  const [data, setData] = useState<DashboardData | null>(null)
  const [tournamentsData, setTournamentsData] = useState<TournamentsPayload | null>(null)
  const [isTournamentsLoading, setIsTournamentsLoading] = useState(false)
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [isPackaged, setIsPackaged] = useState(false)
  const [updateState, setUpdateState] = useState<UpdateState>(DEFAULT_UPDATE_STATE)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [ipcError, setIpcError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const loadInitial = async (): Promise<void> => {
      try {
        const [footballResult, settingsResult, initialUpdateState] = await Promise.all([
          window.api.getFootballData(),
          window.api.getSettings(),
          window.api.getUpdateState()
        ])
        if (!active) return
        setData(footballResult)
        setSettings(settingsResult.settings)
        setIsPackaged(settingsResult.isPackaged)
        setUpdateState(initialUpdateState)
        setIpcError(null)
      } catch {
        if (!active) return
        setIpcError('Не вдалося отримати дані від основного процесу.')
      } finally {
        if (active) setIsInitialLoading(false)
      }
    }

    void loadInitial()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (activeTab !== 'tournaments' || tournamentsData !== null) return
    let active = true

    const loadTournaments = async (): Promise<void> => {
      setIsTournamentsLoading(true)
      try {
        const result = await window.api.getTournamentsData()
        if (!active) return
        setTournamentsData(result)
      } catch {
        if (!active) return
        setTournamentsData({
          tournaments: [],
          updatedAt: null,
          errors: ['Не вдалося завантажити дані турнірів.']
        })
      } finally {
        if (active) setIsTournamentsLoading(false)
      }
    }

    void loadTournaments()
    return () => {
      active = false
    }
  }, [activeTab, tournamentsData])

  useEffect(() => {
    const unsubscribeNav = window.api.onNavigateTab((tab) => {
      setActiveTab(tab)
    })
    const unsubscribeData = window.api.onDataUpdated((freshData) => {
      setData(freshData)
    })
    const unsubscribeUpdater = window.api.onUpdateStatusChanged((nextState) => {
      setUpdateState(nextState)
    })

    return () => {
      unsubscribeNav()
      unsubscribeData()
      unsubscribeUpdater()
    }
  }, [])

  const handleRefresh = async (): Promise<void> => {
    setIsRefreshing(true)
    const shouldRefreshTournaments = tournamentsData !== null || activeTab === 'tournaments'
    if (shouldRefreshTournaments) {
      setIsTournamentsLoading(true)
    }

    try {
      const [footballResult, freshTournaments] = await Promise.all([
        window.api.refreshFootballData(),
        shouldRefreshTournaments ? window.api.refreshTournamentsData() : Promise.resolve(null)
      ])
      setData(footballResult)
      if (freshTournaments) {
        setTournamentsData(freshTournaments)
      }
      setIpcError(null)
    } catch {
      setIpcError('Не вдалося оновити дані. Спробуйте ще раз.')
    } finally {
      setIsRefreshing(false)
      setIsTournamentsLoading(false)
    }
  }

  const handleUpdateSettings = async (partial: Partial<AppSettings>): Promise<void> => {
    setSettings((prev) => ({ ...prev, ...partial }))
    try {
      const payload = await window.api.updateSettings(partial)
      setSettings(payload.settings)
      setIsPackaged(payload.isPackaged)
    } catch {
      setIpcError('Не вдалося зберегти налаштування.')
    }
  }

  const handleSendTestNotification = (): Promise<void> => {
    return window.api.sendTestNotification()
  }

  const handleCheckForUpdates = async (): Promise<void> => {
    const next = await window.api.checkForUpdates()
    setUpdateState(next)
  }

  const handleDownloadUpdate = async (): Promise<void> => {
    const next = await window.api.downloadUpdate()
    setUpdateState(next)
  }

  const handleInstallUpdate = async (): Promise<void> => {
    await window.api.installUpdate()
  }

  const statusIndicator = getStatusIndicator(data, isInitialLoading)
  const updatedTime = formatUpdatedTime(data?.updatedAt ?? null)
  const warningMessages = [...(ipcError ? [ipcError] : []), ...(data?.errors ?? [])]

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0b1120] text-slate-100">
      <aside className="flex w-60 shrink-0 flex-col border-r border-slate-800/90 bg-slate-900/70">
        <div className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-5">
          <div className="h-10 w-1.5 shrink-0 rounded-full bg-gradient-to-b from-[#004D98] via-[#A50044] to-[#EDBB00]" />
          <div>
            <h1 className="text-lg font-bold leading-tight tracking-tight text-white">
              Barca Tray
            </h1>
            <p className="text-xs font-medium text-slate-400">FC Barcelona Tracker</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            const badge =
              item.id === 'injuries' && data && data.sources.transfermarkt !== 'error'
                ? data.injuries.length
                : undefined

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'border border-[#004D98]/50 bg-gradient-to-r from-[#004D98]/45 to-[#A50044]/40 text-white shadow-sm'
                    : 'border border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-[#EDBB00]' : 'text-slate-400'}`} />
                  {item.label}
                </span>

                {badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isActive ? 'bg-slate-950/60 text-[#EDBB00]' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="space-y-2.5 border-t border-slate-800/80 p-3.5">
          <div className="space-y-1 px-0.5 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <span className={`h-2 w-2 rounded-full ${statusIndicator.dotClass}`} />
              <span>{statusIndicator.label}</span>
            </div>
            {updatedTime && (
              <p className="pl-4 text-[11px] text-slate-500">Оновлено: {updatedTime}</p>
            )}
          </div>

          <button
            type="button"
            disabled={isInitialLoading || isRefreshing}
            onClick={handleRefresh}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#004D98]/60 hover:bg-slate-800 hover:text-white active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Оновлення...' : 'Оновити дані'}
          </button>

          <UpdateWidget
            state={updateState}
            onCheck={handleCheckForUpdates}
            onDownload={handleDownloadUpdate}
            onInstall={handleInstallUpdate}
          />
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6">
        {warningMessages.length > 0 && activeTab !== 'settings' && activeTab !== 'tournaments' && (
          <div className="mx-auto mb-4 flex max-w-5xl items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div className="space-y-0.5">
              {warningMessages.map((msg) => (
                <p key={msg}>{msg}</p>
              ))}
            </div>
          </div>
        )}

        {isInitialLoading && !data && activeTab !== 'settings' && activeTab !== 'tournaments' ? (
          <div className="mx-auto flex h-full max-w-5xl flex-col items-center justify-center gap-3 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#EDBB00]" />
            <div>
              <p className="text-sm font-semibold text-white">Завантаження даних «ФК Барселона»</p>
              <p className="mt-0.5 text-xs text-slate-400">
                Отримуємо розклад матчів, статистику та список травмованих...
              </p>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'next-match' && (
              <NextMatchTab
                match={data?.nextMatch ?? null}
                settings={settings}
                onSendTestNotification={handleSendTestNotification}
              />
            )}
            {activeTab === 'injuries' && (
              <InjuriesTab
                injuries={data?.injuries ?? []}
                sourceStatus={data?.sources.transfermarkt ?? 'error'}
              />
            )}
            {activeTab === 'last-match' && <LastMatchTab match={data?.lastMatch ?? null} />}
            {activeTab === 'tournaments' && (
              <TournamentsTab data={tournamentsData} isLoading={isTournamentsLoading} />
            )}
            {activeTab === 'settings' && (
              <SettingsTab
                settings={settings}
                isPackaged={isPackaged}
                onUpdateSettings={handleUpdateSettings}
                onSendTestNotification={handleSendTestNotification}
              />
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default App
