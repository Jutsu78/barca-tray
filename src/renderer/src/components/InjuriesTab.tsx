import { AlertTriangle, CalendarClock, HeartPulse, ShieldCheck, Stethoscope } from 'lucide-react'
import type { DataSourceStatus, InjuredPlayer } from '../types/football'

interface InjuriesTabProps {
  injuries: InjuredPlayer[]
  sourceStatus: DataSourceStatus
}

function formatInjuredCount(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) {
    return `${count} гравець`
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} гравці`
  }
  return `${count} гравців`
}

export function InjuriesTab({ injuries, sourceStatus }: InjuriesTabProps): React.JSX.Element {
  const isErrorEmpty = sourceStatus === 'error' && injuries.length === 0

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#A50044]/40 bg-[#A50044]/15 text-rose-300">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">Лазарет команди</h2>
            <p className="text-xs text-slate-400">
              Актуальний стан травмованих гравців основного складу
            </p>
          </div>
        </div>

        {!isErrorEmpty && (
          <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-semibold text-slate-200">
            {formatInjuredCount(injuries.length)}
          </span>
        )}
      </header>

      {isErrorEmpty ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/30 bg-slate-900/75 px-6 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/15 text-rose-300">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-white">
            Не вдалося завантажити дані про травмованих
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Джерело Transfermarkt тимчасово недоступне, а локальний кеш порожній. Спробуйте
            натиснути «Оновити дані» трохи пізніше.
          </p>
        </div>
      ) : injuries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/75 px-6 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-white">Травмованих гравців немає</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-400">
            Усі футболісти готові до тренувань та участі у найближчому матчі.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {injuries.map((player) => {
            const isOut = player.status === 'out'
            return (
              <article
                key={player.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-5 transition hover:border-slate-700 sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-semibold text-white">{player.name}</h3>
                    <span className="text-xs text-slate-400">• {player.position}</span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        isOut
                          ? 'border-rose-500/35 bg-rose-500/15 text-rose-300'
                          : 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {isOut ? 'Поза грою' : 'Під питанням'}
                    </span>
                  </div>

                  <p className="flex items-center gap-2 text-sm text-slate-300">
                    <Stethoscope className="h-4 w-4 shrink-0 text-slate-500" />
                    <span>{player.injury}</span>
                  </p>
                </div>

                <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 sm:min-w-44">
                  <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    <CalendarClock className="h-3.5 w-3.5 text-[#EDBB00]" />
                    Очікуване повернення
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-100">
                    {player.expectedReturn}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
