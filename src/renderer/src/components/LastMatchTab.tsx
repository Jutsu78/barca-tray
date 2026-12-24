import { useState } from 'react'
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Calendar,
  CircleDot,
  Clock,
  FileText,
  Trophy
} from 'lucide-react'
import type { LastMatchData, MatchEvent, TimelineEvent } from '../types/football'
import { TeamLogo } from './TeamLogo'

interface LastMatchTabProps {
  match: LastMatchData | null
}

type LastMatchViewMode = 'recap' | 'timeline'

function EventIndicator({ event }: { event: MatchEvent }): React.JSX.Element {
  if (event.type === 'yellow') {
    return <span className="inline-block h-3.5 w-2.5 rounded-[2px] bg-amber-400" />
  }
  if (event.type === 'red') {
    return <span className="inline-block h-3.5 w-2.5 rounded-[2px] bg-rose-500" />
  }
  return (
    <CircleDot
      className={`h-4 w-4 ${event.team === 'barca' ? 'text-[#EDBB00]' : 'text-slate-400'}`}
    />
  )
}

function getGoalHeaderLabel(event: TimelineEvent): string {
  if (event.type === 'penalty_goal') return 'ГОЛ! (Пенальті)'
  if (event.type === 'own_goal') return 'АВТОГОЛ'
  return event.detail ? `ГОЛ! • ${event.detail}` : 'ГОЛ!'
}

function getCardHeaderMeta(event: TimelineEvent): { label: string; icon: React.JSX.Element } {
  if (event.type === 'second_yellow') {
    return {
      label: 'ДРУГА ЖОВТА',
      icon: (
        <span className="relative inline-flex h-4 w-4 items-center justify-center">
          <span className="absolute left-0 top-0.5 h-3.5 w-2.5 rounded-[2px] bg-amber-400" />
          <span className="absolute bottom-0 right-0 h-3.5 w-2.5 rounded-[2px] bg-rose-500 ring-1 ring-slate-900" />
        </span>
      )
    }
  }
  if (event.type === 'red_card') {
    return {
      label: 'ЧЕРВОНА КАРТКА',
      icon: <span className="inline-block h-4 w-3 rounded-[2px] bg-rose-500 shadow-sm" />
    }
  }
  return {
    label: 'ЖОВТА КАРТКА',
    icon: <span className="inline-block h-4 w-3 rounded-[2px] bg-amber-400 shadow-sm" />
  }
}

function TimelineCard({
  event,
  homeTeam,
  awayTeam
}: {
  event: TimelineEvent
  homeTeam: string
  awayTeam: string
}): React.JSX.Element {
  const isBarca = event.team === 'barca'

  if (event.type === 'goal' || event.type === 'penalty_goal' || event.type === 'own_goal') {
    return (
      <article className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/85 shadow-md">
        <div
          className={`flex items-center justify-between px-4 py-3 ${
            isBarca ? 'bg-gradient-to-r from-[#A50044] to-[#7c0033]' : 'bg-slate-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <CircleDot className={`h-4 w-4 ${isBarca ? 'text-[#EDBB00]' : 'text-slate-300'}`} />
            <span className="text-xs font-extrabold uppercase tracking-wider text-white">
              {getGoalHeaderLabel(event)}
            </span>
          </div>
          <span className="rounded-md bg-black/25 px-2 py-0.5 font-mono text-xs font-bold text-white">
            {event.minute}
          </span>
        </div>

        {event.scoreAfter && (
          <div className="flex items-center justify-center gap-3 border-b border-slate-800/80 bg-slate-950/75 px-4 py-2 text-xs font-semibold">
            <span className="truncate text-slate-200">{homeTeam}</span>
            <span className="shrink-0 rounded-md border border-slate-700/80 bg-slate-900 px-2.5 py-0.5 font-mono text-sm font-bold text-[#EDBB00]">
              {event.scoreAfter}
            </span>
            <span className="truncate text-slate-200">{awayTeam}</span>
          </div>
        )}

        <div className="space-y-1 p-4">
          <p className="text-base font-bold text-white">{event.player ?? 'Гравець'}</p>
          <p className="text-xs text-slate-400">
            {event.teamName}
            {event.playerMeta ? ` • ${event.playerMeta}` : ''}
          </p>
          {event.assist && (
            <p className="pt-1 text-xs text-slate-300">
              <span className="text-slate-400">Гольова передача:</span>{' '}
              <span className="font-medium text-slate-100">{event.assist}</span>
            </p>
          )}
        </div>
      </article>
    )
  }

  if (event.type === 'substitution') {
    return (
      <article className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80">
        <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-800/50 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
              ЗАМІНА
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                isBarca ? 'bg-[#004D98]/35 text-blue-200' : 'bg-slate-700/70 text-slate-300'
              }`}
            >
              {event.teamName}
            </span>
          </div>
          <span className="font-mono text-xs font-bold text-slate-300">{event.minute}</span>
        </div>

        <div className="divide-y divide-slate-800/80">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                <ArrowUpRight className="h-3.5 w-3.5" />
                ВИХОДИТЬ НА ПОЛЕ
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold text-white">
                {event.playerIn ?? 'Гравець'}
              </p>
            </div>
            {event.playerInMeta && (
              <span className="shrink-0 text-xs text-slate-400">{event.playerInMeta}</span>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-400">
                <ArrowDownLeft className="h-3.5 w-3.5" />
                ЙДЕ З ПОЛЯ
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold text-slate-300">
                {event.playerOut ?? 'Гравець'}
              </p>
            </div>
            {event.playerOutMeta && (
              <span className="shrink-0 text-xs text-slate-500">{event.playerOutMeta}</span>
            )}
          </div>
        </div>
      </article>
    )
  }

  const cardMeta = getCardHeaderMeta(event)
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80">
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-800/50 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          {cardMeta.icon}
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
            {cardMeta.label}
          </span>
        </div>
        <span className="font-mono text-xs font-bold text-slate-300">{event.minute}</span>
      </div>

      <div className="space-y-0.5 p-4">
        <p className="text-sm font-semibold text-white">{event.player ?? 'Гравець'}</p>
        <p className="text-xs text-slate-400">
          {event.teamName}
          {event.playerMeta ? ` • ${event.playerMeta}` : ''}
        </p>
      </div>
    </article>
  )
}

export function LastMatchTab({ match }: LastMatchTabProps): React.JSX.Element {
  const [viewMode, setViewMode] = useState<LastMatchViewMode>('recap')

  if (!match) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/75 px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-slate-700 bg-slate-800/80 text-slate-400">
            <Trophy className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-white">
            Дані про останній завершений матч відсутні
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Спробуйте оновити дані, щоб завантажити підсумки останнього поєдинку «ФК Барселона».
          </p>
        </div>
      </div>
    )
  }

  const barcaName = match.isBarcaHome ? match.homeTeam : match.awayTeam
  const opponentName = match.isBarcaHome ? match.awayTeam : match.homeTeam

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Scoreboard card */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#004D98] via-[#A50044] to-[#EDBB00]" />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#004D98]/60 bg-[#004D98]/20 px-3 py-1 font-medium text-blue-200">
            <Trophy className="h-3.5 w-3.5 text-[#EDBB00]" />
            {match.competition}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {match.date}
          </span>
        </div>

        <div className="my-6 grid grid-cols-1 items-center gap-4 text-center sm:grid-cols-[1fr_auto_1fr]">
          <div className="flex flex-col items-center gap-2 sm:flex-row-reverse sm:justify-start sm:gap-3.5 sm:text-right">
            <TeamLogo logoUrl={match.homeLogoUrl} teamName={match.homeTeam} size="lg" />
            <h2
              className={`text-2xl font-bold tracking-tight ${
                match.isBarcaHome ? 'text-white' : 'text-slate-300'
              }`}
            >
              {match.homeTeam}
            </h2>
          </div>

          <div className="mx-auto inline-flex items-center gap-3 rounded-2xl border border-slate-700/80 bg-slate-950/80 px-6 py-2.5 text-3xl font-extrabold tracking-tight text-white shadow-inner">
            <span>{match.homeScore}</span>
            <span className="text-slate-500">:</span>
            <span>{match.awayScore}</span>
          </div>

          <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-start sm:gap-3.5 sm:text-left">
            <TeamLogo logoUrl={match.awayLogoUrl} teamName={match.awayTeam} size="lg" />
            <h2
              className={`text-2xl font-bold tracking-tight ${
                !match.isBarcaHome ? 'text-white' : 'text-slate-300'
              }`}
            >
              {match.awayTeam}
            </h2>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 border-t border-slate-800 pt-4 text-sm">
          <Award className="h-4 w-4 text-[#EDBB00]" />
          <span className="text-slate-400">Гравець матчу:</span>
          <span className="font-semibold text-[#EDBB00]">{match.mvp}</span>
        </div>
      </section>

      {/* View mode switcher */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/80 p-1">
          <button
            type="button"
            onClick={() => setViewMode('recap')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              viewMode === 'recap'
                ? 'bg-gradient-to-r from-[#004D98]/60 to-[#A50044]/50 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Коротка вижимка
          </button>

          <button
            type="button"
            onClick={() => setViewMode('timeline')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              viewMode === 'timeline'
                ? 'bg-gradient-to-r from-[#004D98]/60 to-[#A50044]/50 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Хронологія
            {match.timeline.length > 0 && (
              <span className="rounded-full bg-slate-950/60 px-1.5 py-0.5 text-[10px] text-[#EDBB00]">
                {match.timeline.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {viewMode === 'recap' ? (
        <>
          {/* Match recap card */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
            <div className="mb-2.5 flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-400" />
              <h3 className="text-base font-semibold text-white">Коротка вижимка матчу</h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">{match.recap}</p>
          </section>

          {/* Events timeline & statistics grid */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Goals & assists summary */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
              <div className="mb-4 flex items-center gap-2">
                <CircleDot className="h-4 w-4 text-[#EDBB00]" />
                <h3 className="text-base font-semibold text-white">Голи та асисти</h3>
              </div>

              {match.events.length === 0 ? (
                <div className="flex min-h-32 items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-4 py-6 text-center text-xs text-slate-400">
                  Голів у матчі не зафіксовано
                </div>
              ) : (
                <ol className="space-y-2.5">
                  {match.events.map((event, index) => {
                    const isBarca = event.team === 'barca'
                    return (
                      <li
                        key={`${event.minute}-${event.player}-${index}`}
                        className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 ${
                          isBarca
                            ? 'border-[#004D98]/40 bg-[#004D98]/15'
                            : 'border-slate-800 bg-slate-800/40'
                        }`}
                      >
                        <span className="w-10 shrink-0 font-mono text-xs font-bold text-slate-300">
                          {event.minute}&apos;
                        </span>

                        <div className="shrink-0">
                          <EventIndicator event={event} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-100">
                            {event.player}
                          </p>
                          {event.assist && (
                            <p className="truncate text-xs text-slate-400">Асист: {event.assist}</p>
                          )}
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isBarca
                              ? 'bg-[#004D98]/40 text-blue-200'
                              : 'bg-slate-700/70 text-slate-300'
                          }`}
                        >
                          {isBarca ? barcaName : opponentName}
                        </span>
                      </li>
                    )
                  })}
                </ol>
              )}
            </section>

            {/* Match statistics */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-blue-400" />
                  <h3 className="text-base font-semibold text-white">Статистика</h3>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-medium">
                  <span className="inline-flex items-center gap-1.5 text-blue-300">
                    <span className="h-2 w-2 rounded-full bg-[#004D98]" />
                    {barcaName}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-rose-300">
                    <span className="h-2 w-2 rounded-full bg-[#A50044]" />
                    {opponentName}
                  </span>
                </div>
              </div>

              {match.stats.length === 0 ? (
                <div className="flex min-h-32 items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-4 py-6 text-center text-xs text-slate-400">
                  Статистика матчу недоступна
                </div>
              ) : (
                <div className="space-y-4">
                  {match.stats.map((stat) => {
                    const total = stat.barca + stat.opponent
                    const barcaPercent = total > 0 ? (stat.barca / total) * 100 : 50
                    const opponentPercent = 100 - barcaPercent
                    const suffix = stat.unit ?? ''

                    return (
                      <div key={stat.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-blue-200">
                            {stat.barca}
                            {suffix}
                          </span>
                          <span className="font-medium text-slate-300">{stat.label}</span>
                          <span className="font-semibold text-rose-200">
                            {stat.opponent}
                            {suffix}
                          </span>
                        </div>

                        <div className="flex h-2.5 w-full gap-1 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-l-full bg-[#004D98] transition-all"
                            style={{ width: `${barcaPercent}%` }}
                          />
                          <div
                            className="h-full rounded-r-full bg-[#A50044] transition-all"
                            style={{ width: `${opponentPercent}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      ) : (
        /* Google-style full match timeline */
        <section className="space-y-3">
          {match.timeline.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/75 px-6 py-14 text-center">
              <Clock className="mb-2.5 h-7 w-7 text-slate-500" />
              <p className="text-sm font-medium text-slate-300">
                Детальна хронологія для цього матчу відсутня.
              </p>
            </div>
          ) : (
            match.timeline.map((event) => (
              <TimelineCard
                key={event.id}
                event={event}
                homeTeam={match.homeTeam}
                awayTeam={match.awayTeam}
              />
            ))
          )}
        </section>
      )}
    </div>
  )
}
