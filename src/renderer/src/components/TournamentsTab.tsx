import { useState } from 'react'
import { AlertTriangle, GitBranch, Loader2, Table2, Trophy } from 'lucide-react'
import type { TournamentId, TournamentsPayload } from '../types/football'
import { PlayoffBracket } from './PlayoffBracket'
import { StandingsTable } from './StandingsTable'

interface TournamentsTabProps {
  data: TournamentsPayload | null
  isLoading: boolean
}

type TournamentSubView = 'table' | 'bracket'

const COMPETITION_TABS: Array<{ id: TournamentId; label: string }> = [
  { id: 'laliga', label: 'Ла Ліга' },
  { id: 'ucl', label: 'Ліга чемпіонів' },
  { id: 'copa-del-rey', label: 'Кубок Іспанії' },
  { id: 'supercopa', label: 'Суперкубок Іспанії' }
]

export function TournamentsTab({ data, isLoading }: TournamentsTabProps): React.JSX.Element {
  const [selectedId, setSelectedId] = useState<TournamentId>('laliga')
  const [uclView, setUclView] = useState<TournamentSubView>('table')

  if (isLoading && !data) {
    return (
      <div className="mx-auto flex h-full max-w-5xl flex-col items-center justify-center gap-3 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#EDBB00]" />
        <div>
          <p className="text-sm font-semibold text-white">Завантаження турнірів</p>
          <p className="mt-0.5 text-xs text-slate-400">
            Отримуємо таблиці Ла Ліги, Ліги чемпіонів та сітки кубкових турнірів...
          </p>
        </div>
      </div>
    )
  }

  const selectedTournament = data?.tournaments.find((t) => t.id === selectedId) ?? null
  const showDualToggle = Boolean(selectedTournament?.hasTable && selectedTournament?.hasBracket)
  const activeView: TournamentSubView = showDualToggle
    ? uclView
    : selectedTournament?.hasTable
      ? 'table'
      : 'bracket'

  const isSelectedEmptyError =
    selectedTournament?.status === 'error' &&
    selectedTournament.standings.length === 0 &&
    selectedTournament.rounds.length === 0

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EDBB00]/35 bg-[#EDBB00]/12 text-[#EDBB00]">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">Турніри</h2>
            <p className="text-xs text-slate-400">
              Таблиці та сітки плей-оф усіх змагань «ФК Барселона»
            </p>
          </div>
        </div>

        {selectedTournament?.seasonLabel && (
          <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-semibold text-slate-200">
            Сезон {selectedTournament.seasonLabel}
          </span>
        )}
      </header>

      {/* Top 4-competition switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5">
          {COMPETITION_TABS.map((tab) => {
            const isActive = selectedId === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedId(tab.id)}
                className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-[#004D98]/70 to-[#A50044]/55 text-white shadow-sm'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Secondary Table / Playoff switcher for UEFA Champions League */}
        {showDualToggle && (
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/85 p-1">
            <button
              type="button"
              onClick={() => setUclView('table')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeView === 'table'
                  ? 'bg-[#004D98]/60 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              Таблиця ліги
            </button>
            <button
              type="button"
              onClick={() => setUclView('bracket')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeView === 'bracket'
                  ? 'bg-[#A50044]/60 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              Плей-оф
            </button>
          </div>
        )}
      </div>

      {data && data.errors.length > 0 && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div className="space-y-0.5">
            {data.errors.map((err) => (
              <p key={err}>{err}</p>
            ))}
          </div>
        </div>
      )}

      {!selectedTournament || isSelectedEmptyError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/30 bg-slate-900/75 px-6 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/15 text-rose-300">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-white">
            Не вдалося завантажити дані турніру
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Спробуйте натиснути «Оновити дані» у бічній панелі трохи пізніше.
          </p>
        </div>
      ) : activeView === 'table' ? (
        <StandingsTable rows={selectedTournament.standings} competitionId={selectedTournament.id} />
      ) : (
        <PlayoffBracket rounds={selectedTournament.rounds} tournamentId={selectedTournament.id} />
      )}
    </div>
  )
}
