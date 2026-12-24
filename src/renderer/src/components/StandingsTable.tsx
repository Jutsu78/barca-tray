import type { StandingRow, StandingZone, TournamentId } from '../types/football'
import { TeamLogo } from './TeamLogo'

interface StandingsTableProps {
  rows: StandingRow[]
  competitionId: TournamentId
}

const ZONE_BAR_CLASS: Record<StandingZone, string> = {
  ucl: 'bg-blue-500',
  'ucl-playoff': 'bg-amber-400',
  uel: 'bg-orange-500',
  uecl: 'bg-emerald-500',
  relegation: 'bg-rose-500',
  eliminated: 'bg-rose-500',
  none: 'bg-transparent'
}

const ZONE_ORDER: StandingZone[] = ['ucl', 'ucl-playoff', 'uel', 'uecl', 'relegation', 'eliminated']

function getZoneLegendLabel(zone: StandingZone, competitionId: TournamentId): string {
  if (competitionId === 'ucl') {
    if (zone === 'ucl') return 'Прямий вихід до 1/8 фіналу (1–8)'
    if (zone === 'ucl-playoff') return 'Стикові матчі плей-оф (9–24)'
    if (zone === 'eliminated') return 'Виліт із турніру (25–36)'
  }

  if (zone === 'ucl') return 'Ліга чемпіонів'
  if (zone === 'ucl-playoff') return 'Стикові матчі ЛЧ'
  if (zone === 'uel') return 'Ліга Європи'
  if (zone === 'uecl') return 'Ліга конференцій'
  if (zone === 'relegation') return 'Зона вильоту'
  if (zone === 'eliminated') return 'Виліт із турніру'
  return ''
}

function formatGoalDiff(gd: number): string {
  if (gd > 0) return `+${gd}`
  return String(gd)
}

export function StandingsTable({ rows, competitionId }: StandingsTableProps): React.JSX.Element {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 px-6 py-12 text-center text-sm text-slate-400">
        Турнірна таблиця наразі недоступна.
      </div>
    )
  }

  const hasFormColumn = rows.some((row) => Boolean(row.form && row.form.length > 0))
  const presentZones = ZONE_ORDER.filter((zone) => rows.some((row) => row.zone === zone))

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="w-11 py-3 pl-3 pr-2 text-center">#</th>
              <th className="py-3 pr-3">Команда</th>
              <th className="w-10 px-2 py-3 text-center" title="Зіграні матчі">
                І
              </th>
              <th className="w-10 px-2 py-3 text-center" title="Перемоги">
                В
              </th>
              <th className="w-10 px-2 py-3 text-center" title="Нічиї">
                Н
              </th>
              <th className="w-10 px-2 py-3 text-center" title="Поразки">
                П
              </th>
              <th className="w-16 px-2 py-3 text-center" title="Забиті та пропущені м’ячі">
                М’ячі
              </th>
              <th className="w-12 px-2 py-3 text-center" title="Різниця м’ячів">
                РМ
              </th>
              <th className="w-12 py-3 pl-2 pr-4 text-center text-slate-200" title="Очки">
                О
              </th>
              {hasFormColumn && <th className="w-24 py-3 pr-4 text-center">Форма</th>}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800/70">
            {rows.map((row) => {
              const gdClass =
                row.goalDiff > 0
                  ? 'text-emerald-400'
                  : row.goalDiff < 0
                    ? 'text-rose-400'
                    : 'text-slate-400'

              return (
                <tr
                  key={`${row.teamId}-${row.rank}`}
                  className={`transition ${
                    row.isBarca
                      ? 'bg-[#004D98]/22 ring-1 ring-inset ring-[#004D98]/55'
                      : 'hover:bg-slate-800/45'
                  }`}
                >
                  <td className="relative py-2.5 pl-3 pr-2 text-center font-mono font-semibold text-slate-300">
                    <span
                      className={`absolute inset-y-1 left-0 w-1 rounded-r-full ${ZONE_BAR_CLASS[row.zone]}`}
                    />
                    <span className={row.isBarca ? 'text-[#EDBB00]' : ''}>{row.rank}</span>
                  </td>

                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2.5">
                      <TeamLogo logoUrl={row.logoUrl} teamName={row.teamName} size="sm" />
                      <span
                        className={`truncate ${
                          row.isBarca ? 'font-bold text-white' : 'font-medium text-slate-200'
                        }`}
                      >
                        {row.teamName}
                      </span>
                    </div>
                  </td>

                  <td className="px-2 py-2.5 text-center font-mono text-slate-300">{row.played}</td>
                  <td className="px-2 py-2.5 text-center font-mono text-slate-300">{row.won}</td>
                  <td className="px-2 py-2.5 text-center font-mono text-slate-400">{row.drawn}</td>
                  <td className="px-2 py-2.5 text-center font-mono text-slate-400">{row.lost}</td>
                  <td className="px-2 py-2.5 text-center font-mono text-slate-300">
                    {row.goalsFor}:{row.goalsAgainst}
                  </td>
                  <td className={`px-2 py-2.5 text-center font-mono font-semibold ${gdClass}`}>
                    {formatGoalDiff(row.goalDiff)}
                  </td>
                  <td className="py-2.5 pl-2 pr-4 text-center font-mono text-sm font-bold text-white">
                    {row.points}
                  </td>

                  {hasFormColumn && (
                    <td className="py-2.5 pr-4">
                      <div className="flex items-center justify-center gap-1">
                        {(row.form ?? []).map((res, idx) => (
                          <span
                            key={`${row.teamId}-f-${idx}`}
                            className={`h-2 w-2 rounded-full ${
                              res === 'W'
                                ? 'bg-emerald-400'
                                : res === 'D'
                                  ? 'bg-slate-400'
                                  : 'bg-rose-500'
                            }`}
                          />
                        ))}
                      </div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {presentZones.length > 0 && (
        <footer className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-800 bg-slate-950/60 px-4 py-3 text-[11px] text-slate-400">
          {presentZones.map((zone) => (
            <span key={zone} className="inline-flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-sm ${ZONE_BAR_CLASS[zone]}`} />
              <span>{getZoneLegendLabel(zone, competitionId)}</span>
            </span>
          ))}
        </footer>
      )}
    </div>
  )
}
