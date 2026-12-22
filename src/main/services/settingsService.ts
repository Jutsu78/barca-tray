import { app } from 'electron'
import { mkdir, readFile, writeFile } from 'fs/promises'
import { dirname, join } from 'path'
import type { AppSettings, ReminderLeadMinutes } from '../../shared/football'

const SETTINGS_FILENAME = 'barca-settings.json'
const LOGIN_ITEM_NAME = 'BarcaTray'
const AUTOSTART_ARGS = ['--autostart']
const VALID_LEAD_MINUTES: ReadonlySet<number> = new Set([15, 30, 60, 120])

const DEFAULT_SETTINGS: AppSettings = {
  notifyBeforeMatch: true,
  reminderMinutesBefore: 60,
  notifyAfterMatch: true,
  launchAtStartup: false
}

function getSettingsFilePath(): string {
  return join(app.getPath('userData'), SETTINGS_FILENAME)
}

function isReminderLeadMinutes(value: unknown): value is ReminderLeadMinutes {
  return typeof value === 'number' && VALID_LEAD_MINUTES.has(value)
}

function getSystemAutostartEnabled(): boolean {
  if (!app.isPackaged) return DEFAULT_SETTINGS.launchAtStartup
  try {
    const loginSettings = app.getLoginItemSettings({ args: AUTOSTART_ARGS })
    if (loginSettings.openAtLogin) return true
    return (loginSettings.launchItems ?? []).some(
      (item) => item.name === LOGIN_ITEM_NAME && item.enabled
    )
  } catch {
    return DEFAULT_SETTINGS.launchAtStartup
  }
}

function sanitizeSettings(raw: unknown): AppSettings {
  if (typeof raw !== 'object' || raw === null) {
    return { ...DEFAULT_SETTINGS }
  }
  const record = raw as Record<string, unknown>

  return {
    notifyBeforeMatch:
      typeof record.notifyBeforeMatch === 'boolean'
        ? record.notifyBeforeMatch
        : DEFAULT_SETTINGS.notifyBeforeMatch,
    reminderMinutesBefore: isReminderLeadMinutes(record.reminderMinutesBefore)
      ? record.reminderMinutesBefore
      : DEFAULT_SETTINGS.reminderMinutesBefore,
    notifyAfterMatch:
      typeof record.notifyAfterMatch === 'boolean'
        ? record.notifyAfterMatch
        : DEFAULT_SETTINGS.notifyAfterMatch,
    launchAtStartup:
      typeof record.launchAtStartup === 'boolean'
        ? record.launchAtStartup
        : DEFAULT_SETTINGS.launchAtStartup
  }
}

export async function getSettings(): Promise<AppSettings> {
  try {
    const raw = await readFile(getSettingsFilePath(), 'utf-8')
    const parsed: unknown = JSON.parse(raw)
    return sanitizeSettings(parsed)
  } catch {
    // On first packaged launch, inherit the startup choice selected in the NSIS installer
    return {
      ...DEFAULT_SETTINGS,
      launchAtStartup: getSystemAutostartEnabled()
    }
  }
}

export async function updateSettings(partial: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings()
  const updated = sanitizeSettings({
    ...current,
    ...partial
  })

  try {
    const filePath = getSettingsFilePath()
    await mkdir(dirname(filePath), { recursive: true })
    await writeFile(filePath, JSON.stringify(updated, null, 2), 'utf-8')
  } catch (error) {
    console.error('[settingsService] Failed to save settings:', error)
  }

  // Only modify Windows startup registry in packaged builds to avoid registering electron.exe during dev
  if (partial.launchAtStartup !== undefined && app.isPackaged) {
    try {
      app.setLoginItemSettings({
        openAtLogin: updated.launchAtStartup,
        name: LOGIN_ITEM_NAME,
        args: AUTOSTART_ARGS
      })
    } catch (error) {
      console.error('[settingsService] Failed to apply login item settings:', error)
    }
  }

  return updated
}
