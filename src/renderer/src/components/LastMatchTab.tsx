import { Award, BarChart3, Calendar, CircleDot, FileText, Trophy } from 'lucide-react'
import type { LastMatchData, MatchEvent } from '../types/football'

interface LastMatchTabProps {
  match: LastMatchData | null
}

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

export function LastMatchTab({ match }: LastMatchTabProps): React.JSX.Element {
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
          <div className="sm:text-right">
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

          <div className="sm:text-left">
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
        {/* Goals & assists timeline */}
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
                        isBarca ? 'bg-[#004D98]/40 text-blue-200' : 'bg-slate-700/70 text-slate-300'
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
    </div>
  )
}
