import { app } from 'electron'
import { mkdir, readFile, writeFile } from 'fs/promises'
import { dirname, join } from 'path'
import type { DashboardData, DataSourceStatus } from '../../shared/football'

const CACHE_FILENAME = 'barca-dashboard-cache.json'

function getCacheFilePath(): string {
  return join(app.getPath('userData'), CACHE_FILENAME)
}

function isValidStatus(value: unknown): value is DataSourceStatus {
  return value === 'live' || value === 'cached' || value === 'error'
}

function hasCurrentSchema(record: Record<string, unknown>): boolean {
  if (record.nextMatch !== null && record.nextMatch !== undefined) {
    if (typeof record.nextMatch !== 'object') return false
    const nextMatch = record.nextMatch as Record<string, unknown>
    if (typeof nextMatch.id !== 'string' || !nextMatch.id) return false
  }

  if (record.lastMatch !== null && record.lastMatch !== undefined) {
    if (typeof record.lastMatch !== 'object') return false
    const lastMatch = record.lastMatch as Record<string, unknown>
    if (typeof lastMatch.id !== 'string' || !lastMatch.id) return false
    if (!Array.isArray(lastMatch.timeline)) return false
  }

  return true
}

function isDashboardData(value: unknown): value is DashboardData {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>

  if (!Array.isArray(record.injuries) || !Array.isArray(record.errors)) return false
  if (record.updatedAt !== null && typeof record.updatedAt !== 'string') return false

  if (typeof record.sources !== 'object' || record.sources === null) return false
  const sources = record.sources as Record<string, unknown>
  if (!isValidStatus(sources.espn) || !isValidStatus(sources.transfermarkt)) return false

  return hasCurrentSchema(record)
}

export async function readDashboardCache(): Promise<DashboardData | null> {
  try {
    const raw = await readFile(getCacheFilePath(), 'utf-8')
    const parsed: unknown = JSON.parse(raw)
    return isDashboardData(parsed) ? parsed : null
  } catch {
    return null
  }
}

export async function writeDashboardCache(data: DashboardData): Promise<void> {
  try {
    const filePath = getCacheFilePath()
    await mkdir(dirname(filePath), { recursive: true })
    await writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8')
  } catch (error) {
    console.error('[cacheService] Failed to write dashboard cache:', error)
  }
}
