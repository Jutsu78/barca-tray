import { CheckCircle2, Download, Loader2, RefreshCw, RotateCcw } from 'lucide-react'
import type { UpdateState } from '../types/football'

interface UpdateWidgetProps {
  state: UpdateState
  onCheck: () => Promise<void>
  onDownload: () => Promise<void>
  onInstall: () => Promise<void>
}

export function UpdateWidget({
  state,
  onCheck,
  onDownload,
  onInstall
}: UpdateWidgetProps): React.JSX.Element {
  const showTargetBadge =
    Boolean(state.availableVersion) &&
    (state.status === 'available' ||
      state.status === 'downloading' ||
      state.status === 'downloaded')

  const progress = state.downloadProgress ?? 0

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold tracking-tight text-slate-100">
          v{state.currentVersion}
        </span>

        {showTargetBadge && state.availableVersion && (
          <span className="rounded-md border border-[#EDBB00]/35 bg-[#A50044]/25 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#EDBB00]">
            → v{state.availableVersion}
          </span>
        )}
      </div>

      <div className="mt-1.5">
        {state.status === 'idle' && (
          <button
            type="button"
            onClick={() => void onCheck()}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-400 transition hover:text-blue-300"
          >
            <RefreshCw className="h-3 w-3" />
            Перевірити оновлення
          </button>
        )}

        {state.status === 'checking' && (
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
            <Loader2 className="h-3 w-3 animate-spin text-[#EDBB00]" />
            Перевірка оновлень...
          </div>
        )}

        {state.status === 'not-available' && (
          <button
            type="button"
            onClick={() => void onCheck()}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-emerald-400 transition hover:text-emerald-300"
          >
            <CheckCircle2 className="h-3 w-3" />
            Актуальна версія
          </button>
        )}

        {state.status === 'dev-mode' && (
          <p className="text-[11px] text-slate-500">Доступно у .exe версії</p>
        )}

        {state.status === 'available' && (
          <button
            type="button"
            onClick={() => void onDownload()}
            className="mt-0.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#004D98]/60 bg-[#004D98]/35 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#004D98]/55 active:scale-[0.98]"
          >
            <Download className="h-3 w-3 text-[#EDBB00]" />
            Завантажити v{state.availableVersion}
          </button>
        )}

        {state.status === 'downloading' && (
          <div className="space-y-1.5 pt-0.5">
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span>Завантаження {progress}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#004D98] via-[#A50044] to-[#EDBB00] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {state.status === 'downloaded' && (
          <button
            type="button"
            onClick={() => void onInstall()}
            className="mt-0.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#004D98] to-[#A50044] px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98]"
          >
            <RotateCcw className="h-3 w-3 text-[#EDBB00]" />
            Перезапустити і оновити
          </button>
        )}

        {state.status === 'error' && (
          <div className="space-y-1">
            <p className="text-[11px] text-rose-400">
              {state.errorMessage ?? 'Не вдалося перевірити оновлення'}
            </p>
            <button
              type="button"
              onClick={() => void onCheck()}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-300 transition hover:text-white"
            >
              <RefreshCw className="h-3 w-3" />
              Спробувати ще раз
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
