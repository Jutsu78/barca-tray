import { useState } from 'react'
import {
  Bell,
  BellOff,
  BellRing,
  Calendar,
  CalendarOff,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  Trophy,
  Users
} from 'lucide-react'
import type { AppSettings, NextMatchData, PlayerLineup, TeamLineup } from '../types/football'
import { TeamLogo } from './TeamLogo'

interface NextMatchTabProps {
  match: NextMatchData | null
  settings: AppSettings
  onSendTestNotification: () => Promise<void>
}

const POSITION_META: Record<PlayerLineup['position'], { label: string; className: string }> = {
  GK: {
    label: 'ВР',
    className: 'bg-[#EDBB00]/15 text-[#EDBB00] border-[#EDBB00]/30'
  },
  DEF: {
    label: 'ЗАХ',
    className: 'bg-[#004D98]/25 text-blue-300 border-[#004D98]/50'
  },
  MID: {
    label: 'ПЗ',
    className: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
  },
  FWD: {
    label: 'НАП',
    className: 'bg-[#A50044]/25 text-rose-300 border-[#A50044]/50'
  }
}

function formatKickoff(iso: string): string {
  const formatted = new Intl.DateTimeFormat('uk-UA', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(iso))

  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

function LineupCard({
  lineup,
  accentClass
}: {
  lineup: TeamLineup
  accentClass: string
}): React.JSX.Element {
  const hasPlayers = lineup.players.length > 0

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <span className={`h-3 w-1.5 rounded-full ${accentClass}`} />
          <h3 className="text-sm font-semibold text-slate-100">{lineup.teamName}</h3>
        </div>
        {lineup.formation && lineup.formation !== '—' && (
          <span className="rounded-md border border-slate-700/80 bg-slate-800/80 px-2 py-0.5 text-xs font-medium text-slate-300">
            Схема {lineup.formation}
          </span>
        )}
      </div>

      {!hasPlayers ? (
        <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-4 py-8 text-center">
          <Users className="mb-2 h-5 w-5 text-slate-500" />
          <p className="text-xs font-medium text-slate-400">Склад ще не опубліковано</p>
        </div>
      ) : (
        <ul className="space-y-1.5">
          {lineup.players.map((player) => {
            const pos = POSITION_META[player.position]
            return (
              <li
                key={`${lineup.teamName}-${player.number}-${player.name}`}
                className="flex items-center justify-between rounded-lg bg-slate-800/40 px-2.5 py-1.5 text-xs transition hover:bg-slate-800/70"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="w-6 shrink-0 text-right font-mono font-semibold text-slate-400">
                    {player.number > 0 ? player.number : '—'}
                  </span>
                  <span className="truncate font-medium text-slate-100">{player.name}</span>
                </div>
                <span
                  className={`ml-2 shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${pos.className}`}
                >
                  {pos.label}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function NextMatchTab({
  match,
  settings,
  onSendTestNotification
}: NextMatchTabProps): React.JSX.Element {
  const [isSending, setIsSending] = useState(false)

  if (!match) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/75 px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-slate-700 bg-slate-800/80 text-slate-400">
            <CalendarOff className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-white">
            Найближчих запланованих матчів наразі не знайдено
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Щойно розклад «ФК Барселона» оновиться на ESPN, наступний матч з’явиться тут
            автоматично.
          </p>
        </div>
      </div>
    )
  }

  const handleTestNotification = async (): Promise<void> => {
    setIsSending(true)
    try {
      await onSendTestNotification()
    } finally {
      setIsSending(false)
    }
  }

  const kickoffLabel = formatKickoff(match.kickoffIso)

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Match hero card */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#004D98] via-[#EDBB00] to-[#A50044]" />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#004D98]/60 bg-[#004D98]/20 px-3 py-1 text-xs font-medium text-blue-200">
            <Trophy className="h-3.5 w-3.5 text-[#EDBB00]" />
            {match.competition}
          </span>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {kickoffLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {match.stadium}
            </span>
          </div>
        </div>

        <div className="my-6 grid grid-cols-1 items-center gap-4 text-center sm:grid-cols-[1fr_auto_1fr]">
          <div className="flex flex-col items-center gap-2 sm:flex-row-reverse sm:justify-start sm:gap-3.5 sm:text-right">
            <TeamLogo logoUrl={match.homeLogoUrl} teamName={match.homeTeam} size="lg" />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Господарі
              </p>
              <h2 className="mt-0.5 text-2xl font-bold tracking-tight text-white">
                {match.homeTeam}
              </h2>
            </div>
          </div>

          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-slate-700/80 bg-slate-800/80 text-xs font-bold uppercase text-[#EDBB00]">
            —
          </div>

          <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-start sm:gap-3.5 sm:text-left">
            <TeamLogo logoUrl={match.awayLogoUrl} teamName={match.awayTeam} size="lg" />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Гості
              </p>
              <h2 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-100">
                {match.awayTeam}
              </h2>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-300">
            {settings.notifyBeforeMatch ? (
              <>
                <BellRing className="h-4 w-4 shrink-0 text-[#EDBB00]" />
                <span>
                  Сповіщення у Windows заплановано за{' '}
                  <strong className="font-semibold text-white">
                    {settings.reminderMinutesBefore} хв
                  </strong>{' '}
                  до початку
                </span>
              </>
            ) : (
              <>
                <BellOff className="h-4 w-4 shrink-0 text-slate-500" />
                <span className="text-slate-400">
                  Сповіщення перед матчем вимкнено у налаштуваннях
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={isSending}
            onClick={handleTestNotification}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-[#004D98] to-[#A50044] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
          >
            <Bell className="h-3.5 w-3.5" />
            {isSending ? 'Надсилання...' : 'Тест сповіщення'}
          </button>
        </div>
      </section>

      {/* Pre-match prediction card */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#EDBB00]" />
            <h3 className="text-base font-semibold text-white">Передматчевий прогноз</h3>
          </div>

          <span className="inline-flex items-center rounded-full border border-[#EDBB00]/35 bg-[#EDBB00]/10 px-3 py-1 text-xs font-medium text-[#EDBB00]">
            Фаворит: {match.prediction.favorite}
          </span>
        </div>

        <p className="mb-5 text-sm leading-relaxed text-slate-300">{match.prediction.summary}</p>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-blue-300">
              {match.homeTeam} • {match.prediction.homeWinChance}%
            </span>
            <span className="text-slate-400">Нічия • {match.prediction.drawChance}%</span>
            <span className="text-rose-300">
              {match.awayTeam} • {match.prediction.awayWinChance}%
            </span>
          </div>

          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-[#004D98] transition-all"
              style={{ width: `${match.prediction.homeWinChance}%` }}
            />
            <div
              className="h-full bg-slate-500 transition-all"
              style={{ width: `${match.prediction.drawChance}%` }}
            />
            <div
              className="h-full bg-[#A50044] transition-all"
              style={{ width: `${match.prediction.awayWinChance}%` }}
            />
          </div>
        </div>
      </section>

      {/* Lineups section */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-blue-400" />
            <h3 className="text-base font-semibold text-white">Стартові склади</h3>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            {match.lineupsConfirmed ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Офіційні склади підтверджено
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5 text-[#EDBB00]" />
                Орієнтовні склади — офіційне підтвердження за ~1 год до матчу
              </>
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <LineupCard lineup={match.homeLineup} accentClass="bg-[#004D98]" />
          <LineupCard lineup={match.awayLineup} accentClass="bg-[#A50044]" />
        </div>
      </section>
    </div>
  )
}
