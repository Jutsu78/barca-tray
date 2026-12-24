import { useState } from 'react'
import { Calendar, GitBranch, Shield } from 'lucide-react'
import type { BracketRound, BracketTeam, BracketTie, TournamentId } from '../types/football'
import { TeamLogo } from './TeamLogo'

interface PlayoffBracketProps {
  rounds: BracketRound[]
  tournamentId: TournamentId
}

type BracketFilter = 'all' | 'barca'

function TieTeamRow({
  team,
  showScore
}: {
  team: BracketTeam
  showScore: boolean
}): React.JSX.Element {
  const isBold = Boolean(team.isWinner || team.isBarca)

  return (
    <div className="flex items-center justify-between gap-2.5 px-3 py-2">
      <div className="flex min-w-0 items-center gap-2">
        <TeamLogo logoUrl={team.logoUrl} teamName={team.name} size="sm" />
        <span
          className={`truncate text-xs ${
            team.isBarca
              ? 'font-bold text-[#EDBB00]'
              : isBold
                ? 'font-semibold text-white'
                : 'font-medium text-slate-300'
          }`}
        >
          {team.name}
        </span>
      </div>

      <span
        className={`shrink-0 font-mono text-xs ${
          team.isWinner
            ? 'font-extrabold text-white'
            : showScore
              ? 'font-semibold text-slate-400'
              : 'text-slate-600'
        }`}
      >
        {showScore && team.score !== undefined ? team.score : '—'}
      </span>
    </div>
  )
}

function TieCard({ tie }: { tie: BracketTie }): React.JSX.Element {
  const showScore = tie.status === 'completed' || tie.status === 'live'

  return (
    <article
      className={`overflow-hidden rounded-xl border transition ${
        tie.isBarcaTie
          ? 'border-[#004D98]/70 bg-slate-900/95 shadow-md ring-1 ring-[#EDBB00]/30'
          : 'border-slate-800 bg-slate-900/75 hover:border-slate-700'
      }`}
    >
      <div
        className={`flex items-center justify-between gap-2 border-b px-3 py-1.5 text-[10px] font-medium ${
          tie.isBarcaTie
            ? 'border-[#004D98]/40 bg-gradient-to-r from-[#004D98]/30 to-[#A50044]/20 text-blue-200'
            : 'border-slate-800/80 bg-slate-950/50 text-slate-400'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          {tie.status === 'live' ? (
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          ) : (
            <Calendar className="h-3 w-3 shrink-0 opacity-75" />
          )}
          <span className="truncate">{tie.dateLabel}</span>
        </span>

        {tie.isBarcaTie && (
          <span className="shrink-0 rounded-full bg-[#EDBB00]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#EDBB00]">
            Барса
          </span>
        )}
      </div>

      <div className="divide-y divide-slate-800/70">
        <TieTeamRow team={tie.home} showScore={showScore} />
        <TieTeamRow team={tie.away} showScore={showScore} />
      </div>

      {tie.legSummary && (
        <div className="border-t border-slate-800/70 bg-slate-950/50 px-3 py-1.5 text-[10px] text-slate-400">
          {tie.legSummary}
        </div>
      )}
    </article>
  )
}

export function PlayoffBracket({ rounds, tournamentId }: PlayoffBracketProps): React.JSX.Element {
  const [filter, setFilter] = useState<BracketFilter>('all')

  if (rounds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/75 px-6 py-16 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-slate-700 bg-slate-800/80 text-slate-400">
          <GitBranch className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-white">Сітка плей-оф ще не сформована</h3>
        <p className="mt-1 max-w-md text-sm text-slate-400">
          {tournamentId === 'ucl'
            ? 'Сітка плей-оф з’явиться після завершення етапу ліги та жеребкування.'
            : 'Матчі стадії плей-оф для цього турніру з’являться після офіційного жеребкування.'}
        </p>
      </div>
    )
  }

  const totalTies = rounds.reduce((sum, round) => sum + round.ties.length, 0)
  const hasBarcaTies = rounds.some((round) => round.ties.some((tie) => tie.isBarcaTie))
  const showFilterToggle = totalTies > 4 && hasBarcaTies

  const filteredRounds =
    filter === 'barca'
      ? rounds
          .map((round) => ({
            ...round,
            ties: round.ties.filter((tie) => tie.isBarcaTie)
          }))
          .filter((round) => round.ties.length > 0)
      : rounds

  const largeRounds = filteredRounds.filter((round) => round.ties.length > 8)
  const treeRounds = filteredRounds.filter((round) => round.ties.length <= 8)

  return (
    <div className="space-y-5">
      {showFilterToggle && (
        <div className="flex items-center justify-end">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/85 p-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === 'all'
                  ? 'bg-gradient-to-r from-[#004D98]/60 to-[#A50044]/50 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Усі матчі
            </button>
            <button
              type="button"
              onClick={() => setFilter('barca')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === 'barca'
                  ? 'bg-gradient-to-r from-[#004D98]/60 to-[#A50044]/50 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Shield className="h-3.5 w-3.5 text-[#EDBB00]" />
              Шлях Барселони
            </button>
          </div>
        </div>
      )}

      {/* Classic horizontal bracket tree for rounds with <= 8 ties */}
      {treeRounds.length > 0 && (
        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max items-stretch gap-6">
            {treeRounds.map((round, colIdx) => {
              const nextRound = treeRounds[colIdx + 1]
              const connectsToNext =
                Boolean(nextRound) &&
                nextRound.ties.length > 0 &&
                round.ties.length === nextRound.ties.length * 2

              return (
                <div key={round.id} className="flex w-72 shrink-0 flex-col">
                  <div className="mb-3 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                      {round.name}
                    </h3>
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
                      {round.ties.length}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-around gap-4">
                    {round.ties.map((tie, tieIdx) => {
                      const isTopOfPair = tieIdx % 2 === 0
                      return (
                        <div key={tie.id} className="relative">
                          <TieCard tie={tie} />

                          {/* Subtle bracket connectors when rounds halve cleanly (e.g. 4->2->1 or 2->1) */}
                          {connectsToNext && (
                            <>
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute -right-3 top-1/2 h-px w-3 bg-slate-700"
                              />
                              <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute -right-3 w-px bg-slate-700 ${
                                  isTopOfPair ? 'top-1/2 bottom-[-1rem]' : 'top-[-1rem] bottom-1/2'
                                }`}
                              />
                              {isTopOfPair && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute -right-6 bottom-[-0.5rem] h-px w-3 bg-slate-700"
                                />
                              )}
                            </>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Compact 2-column grid for large early rounds (> 8 ties, e.g. Round of 32) */}
      {largeRounds.map((round) => (
        <section key={round.id} className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              {round.name}
            </h3>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-400">
              {round.ties.length} матчів
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {round.ties.map((tie) => (
              <TieCard key={tie.id} tie={tie} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
