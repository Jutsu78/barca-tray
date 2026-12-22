import { app } from 'electron'
import { mkdir, readFile, writeFile } from 'fs/promises'
import { dirname, join } from 'path'
import type { DashboardData, TabId } from '../../shared/football'
import { getDashboardData } from './footballService'
import { getSettings } from './settingsService'

const STATE_FILENAME = 'barca-notifications-state.json'
const MAX_STORED_IDS = 30
const CHECK_INTERVAL_MS = 60 * 1000
const INITIAL_DELAY_MS = 10 * 1000
const MATCHDAY_REFRESH_INTERVAL_MS = 10 * 60 * 1000
const POST_MATCH_WINDOW_MS = 18 * 60 * 60 * 1000

interface NotificationsState {
  notifiedPreMatchIds: string[]
  notifiedPostMatchIds: string[]
}

export interface SchedulerCallbacks {
  onNotify: (title: string, body: string, targetTab: TabId) => void
  onDataUpdated?: (data: DashboardData) => void
}

let activeCallbacks: SchedulerCallbacks | null = null
let initialTimer: ReturnType<typeof setTimeout> | null = null
let intervalTimer: ReturnType<typeof setInterval> | null = null
let isChecking = false
let lastMatchdayRefreshMs = 0

function getStateFilePath(): string {
  return join(app.getPath('userData'), STATE_FILENAME)
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string').slice(-MAX_STORED_IDS)
}

async function readNotificationsState(): Promise<NotificationsState> {
  try {
    const raw = await readFile(getStateFilePath(), 'utf-8')
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) {
      return { notifiedPreMatchIds: [], notifiedPostMatchIds: [] }
    }
    const record = parsed as Record<string, unknown>
    return {
      notifiedPreMatchIds: toStringArray(record.notifiedPreMatchIds),
      notifiedPostMatchIds: toStringArray(record.notifiedPostMatchIds)
    }
  } catch {
    return { notifiedPreMatchIds: [], notifiedPostMatchIds: [] }
  }
}

async function writeNotificationsState(state: NotificationsState): Promise<void> {
  const capped: NotificationsState = {
    notifiedPreMatchIds: state.notifiedPreMatchIds.slice(-MAX_STORED_IDS),
    notifiedPostMatchIds: state.notifiedPostMatchIds.slice(-MAX_STORED_IDS)
  }

  try {
    const filePath = getStateFilePath()
    await mkdir(dirname(filePath), { recursive: true })
    await writeFile(filePath, JSON.stringify(capped, null, 2), 'utf-8')
  } catch (error) {
    console.error('[schedulerService] Failed to persist notification state:', error)
  }
}

function appendUniqueId(ids: string[], id: string): string[] {
  if (ids.includes(id)) return ids
  return [...ids, id].slice(-MAX_STORED_IDS)
}

async function runSchedulerCheck(): Promise<void> {
  if (!activeCallbacks || isChecking) return
  isChecking = true

  try {
    const [settings, state] = await Promise.all([getSettings(), readNotificationsState()])
    let data = await getDashboardData(false)
    let stateChanged = false
    const now = Date.now()

    // Refresh more frequently around kickoff and during a live match so lineups & results arrive promptly
    if (data.nextMatch) {
      const kickoffMs = Date.parse(data.nextMatch.kickoffIso)
      if (!Number.isNaN(kickoffMs)) {
        const minutesUntilKickoff = (kickoffMs - now) / 60_000
        const isMatchWindow = minutesUntilKickoff <= 90 && minutesUntilKickoff > -180
        if (isMatchWindow && now - lastMatchdayRefreshMs >= MATCHDAY_REFRESH_INTERVAL_MS) {
          lastMatchdayRefreshMs = now
          data = await getDashboardData(true)
          activeCallbacks.onDataUpdated?.(data)
        }
      }
    }

    // 1. Pre-match reminder check
    if (settings.notifyBeforeMatch && data.nextMatch) {
      const kickoffMs = Date.parse(data.nextMatch.kickoffIso)
      if (!Number.isNaN(kickoffMs)) {
        const minutesUntilKickoff = (kickoffMs - now) / 60_000
        if (
          minutesUntilKickoff > 0 &&
          minutesUntilKickoff <= settings.reminderMinutesBefore &&
          !state.notifiedPreMatchIds.includes(data.nextMatch.id)
        ) {
          const freshData = await getDashboardData(true)
          lastMatchdayRefreshMs = Date.now()
          activeCallbacks.onDataUpdated?.(freshData)

          const matchToNotify = freshData.nextMatch ?? data.nextMatch
          const freshMinutes = Math.max(
            1,
            Math.round((Date.parse(matchToNotify.kickoffIso) - Date.now()) / 60_000)
          )

          state.notifiedPreMatchIds = appendUniqueId(state.notifiedPreMatchIds, data.nextMatch.id)
          if (matchToNotify.id !== data.nextMatch.id) {
            state.notifiedPreMatchIds = appendUniqueId(state.notifiedPreMatchIds, matchToNotify.id)
          }
          stateChanged = true

          activeCallbacks.onNotify(
            'Скоро матч • ФК Барселона',
            `${matchToNotify.homeTeam} — ${matchToNotify.awayTeam} почнеться через ${freshMinutes} хв. Відкрий, щоб глянути склади та прогноз.`,
            'next-match'
          )
          data = freshData
        }
      }
    }

    // 2. Post-match summary notification check
    if (settings.notifyAfterMatch && data.lastMatch) {
      const matchTimestamp = data.lastMatch.dateIso
        ? Date.parse(data.lastMatch.dateIso)
        : Number.NaN
      const ageMs = Number.isNaN(matchTimestamp)
        ? Number.POSITIVE_INFINITY
        : Date.now() - matchTimestamp

      if (
        ageMs >= 0 &&
        ageMs <= POST_MATCH_WINDOW_MS &&
        !state.notifiedPostMatchIds.includes(data.lastMatch.id)
      ) {
        state.notifiedPostMatchIds = appendUniqueId(state.notifiedPostMatchIds, data.lastMatch.id)
        stateChanged = true

        activeCallbacks.onNotify(
          'Матч завершено • ФК Барселона',
          `${data.lastMatch.homeTeam} ${data.lastMatch.homeScore}:${data.lastMatch.awayScore} ${data.lastMatch.awayTeam}. Коротка вижимка та хронологія вже готові!`,
          'last-match'
        )
      }
    }

    if (stateChanged) {
      await writeNotificationsState(state)
    }
  } catch (error) {
    console.error('[schedulerService] Background check failed:', error)
  } finally {
    isChecking = false
  }
}

export function startScheduler(callbacks: SchedulerCallbacks): void {
  stopScheduler()
  activeCallbacks = callbacks

  initialTimer = setTimeout(() => {
    void runSchedulerCheck()
  }, INITIAL_DELAY_MS)

  intervalTimer = setInterval(() => {
    void runSchedulerCheck()
  }, CHECK_INTERVAL_MS)
}

export function stopScheduler(): void {
  if (initialTimer) {
    clearTimeout(initialTimer)
    initialTimer = null
  }
  if (intervalTimer) {
    clearInterval(intervalTimer)
    intervalTimer = null
  }
  activeCallbacks = null
}

export function triggerSchedulerCheck(): void {
  void runSchedulerCheck()
}
