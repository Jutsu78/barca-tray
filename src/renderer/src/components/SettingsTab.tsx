import { useState } from 'react'
import { Bell, BellRing, Info, Monitor, Settings, Trophy } from 'lucide-react'
import type { AppSettings, ReminderLeadMinutes } from '../types/football'

interface SettingsTabProps {
  settings: AppSettings
  isPackaged: boolean
  onUpdateSettings: (partial: Partial<AppSettings>) => Promise<void>
  onSendTestNotification: () => Promise<void>
}

const LEAD_TIME_OPTIONS: ReminderLeadMinutes[] = [15, 30, 60, 120]

function ToggleSwitch({
  checked,
  onChange,
  ariaLabel
}: {
  checked: boolean
  onChange: (next: boolean) => void
  ariaLabel: string
}): React.JSX.Element {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition ${
        checked
          ? 'border-[#004D98] bg-gradient-to-r from-[#004D98] to-[#A50044]'
          : 'border-slate-700 bg-slate-800'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
          checked ? 'translate-x-5.5' : 'translate-x-1'
        }`}
      />
    </button>
  )
}

export function SettingsTab({
  settings,
  isPackaged,
  onUpdateSettings,
  onSendTestNotification
}: SettingsTabProps): React.JSX.Element {
  const [isSendingTest, setIsSendingTest] = useState(false)

  const handleTestNotification = async (): Promise<void> => {
    setIsSendingTest(true)
    try {
      await onSendTestNotification()
    } finally {
      setIsSendingTest(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#004D98]/50 bg-[#004D98]/20 text-blue-300">
          <Settings className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">Налаштування</h2>
          <p className="text-xs text-slate-400">
            Керування сповіщеннями Windows та поведінкою додатку у фоні
          </p>
        </div>
      </header>

      {/* Card 1: Pre-match reminder */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EDBB00]/30 bg-[#EDBB00]/10 text-[#EDBB00]">
              <BellRing className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Нагадування перед матчем</h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Надсилати сповіщення у Windows перед початком гри та автоматично оновлювати офіційні
                склади.
              </p>
            </div>
          </div>

          <ToggleSwitch
            checked={settings.notifyBeforeMatch}
            ariaLabel="Нагадування перед матчем"
            onChange={(next) => {
              void onUpdateSettings({ notifyBeforeMatch: next })
            }}
          />
        </div>

        <div className="mt-4 border-t border-slate-800/80 pt-4">
          <p className="mb-2.5 text-xs font-medium text-slate-400">
            За скільки часу попереджати до стартового свистка:
          </p>
          <div className="flex flex-wrap gap-2">
            {LEAD_TIME_OPTIONS.map((minutes) => {
              const isSelected = settings.reminderMinutesBefore === minutes
              return (
                <button
                  key={minutes}
                  type="button"
                  disabled={!settings.notifyBeforeMatch}
                  onClick={() => {
                    void onUpdateSettings({ reminderMinutesBefore: minutes })
                  }}
                  className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                    !settings.notifyBeforeMatch
                      ? 'cursor-not-allowed border-slate-800 bg-slate-900/50 text-slate-600'
                      : isSelected
                        ? 'cursor-pointer border-[#004D98]/70 bg-gradient-to-r from-[#004D98]/55 to-[#A50044]/45 text-white shadow-sm'
                        : 'cursor-pointer border-slate-700/80 bg-slate-800/60 text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {minutes} хв
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Card 2: Post-match notifications */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#A50044]/40 bg-[#A50044]/15 text-rose-300">
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Післяматчеві сповіщення</h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Повідомляти у Windows, коли матч «ФК Барселона» завершиться і стануть доступні
                фінальний рахунок, вижимка та хронологія.
              </p>
            </div>
          </div>

          <ToggleSwitch
            checked={settings.notifyAfterMatch}
            ariaLabel="Післяматчеві сповіщення"
            onChange={(next) => {
              void onUpdateSettings({ notifyAfterMatch: next })
            }}
          />
        </div>
      </section>

      {/* Card 3: Launch at Windows startup */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#004D98]/40 bg-[#004D98]/15 text-blue-300">
              <Monitor className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Запуск із Windows</h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Автоматично запускати Barca Tray після входу в систему для роботи у системному треї.
              </p>
            </div>
          </div>

          <ToggleSwitch
            checked={settings.launchAtStartup}
            ariaLabel="Запуск із Windows"
            onChange={(next) => {
              void onUpdateSettings({ launchAtStartup: next })
            }}
          />
        </div>

        {!isPackaged && (
          <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>Автозапуск у реєстрі Windows активується у зібраній версії додатку (.exe).</span>
          </div>
        )}
      </section>

      {/* Card 4: Test Windows notification */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-200">
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Перевірка сповіщень</h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Надішліть тестове сповіщення Windows, щоб переконатися, що повідомлення відображаються
              коректно.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isSendingTest}
          onClick={handleTestNotification}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#004D98] to-[#A50044] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
        >
          <Bell className="h-3.5 w-3.5" />
          {isSendingTest ? 'Надсилання...' : 'Надіслати тест'}
        </button>
      </section>
    </div>
  )
}
