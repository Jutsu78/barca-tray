import { useState } from 'react'
import { CalendarClock, HeartPulse, RefreshCw, Trophy } from 'lucide-react'
import { InjuriesTab } from './components/InjuriesTab'
import { LastMatchTab } from './components/LastMatchTab'
import { NextMatchTab } from './components/NextMatchTab'
import { mockInjuries, mockLastMatch, mockNextMatch } from './data/mockData'
import type { TabId } from './types/football'

interface NavItem {
  id: TabId
  label: string
  icon: typeof CalendarClock
  badge?: number
}

const NAV_ITEMS: NavItem[] = [
  { id: 'next-match', label: 'Наступний матч', icon: CalendarClock },
  { id: 'injuries', label: 'Травми', icon: HeartPulse, badge: mockInjuries.length },
  { id: 'last-match', label: 'Останній матч', icon: Trophy }
]

function App(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<TabId>('next-match')

  const handleSendTestNotification = (): Promise<void> => {
    return window.api.sendTestNotification()
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0b1120] text-slate-100">
      <aside className="flex w-60 shrink-0 flex-col border-r border-slate-800/90 bg-slate-900/70">
        {/* Brand header */}
        <div className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-5">
          <div className="h-10 w-1.5 shrink-0 rounded-full bg-gradient-to-b from-[#004D98] via-[#A50044] to-[#EDBB00]" />
          <div>
            <h1 className="text-lg font-bold leading-tight tracking-tight text-white">
              Barca Tray
            </h1>
            <p className="text-xs font-medium text-slate-400">FC Barcelona Tracker</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id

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

                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isActive ? 'bg-slate-950/60 text-[#EDBB00]' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Sidebar footer */}
        <div className="space-y-2.5 border-t border-slate-800/80 p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="h-2 w-2 rounded-full bg-[#EDBB00]" />
            <span>Режим даних: Демо</span>
          </div>

          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-800/50 px-3 py-2 text-xs font-medium text-slate-500"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Оновити дані (скоро)
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6">
        {activeTab === 'next-match' && (
          <NextMatchTab match={mockNextMatch} onSendTestNotification={handleSendTestNotification} />
        )}
        {activeTab === 'injuries' && <InjuriesTab injuries={mockInjuries} />}
        {activeTab === 'last-match' && <LastMatchTab match={mockLastMatch} />}
      </main>
    </div>
  )
}

export default App
