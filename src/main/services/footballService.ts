import type { DashboardData, DataSourceStatus } from '../../shared/football'
import { readDashboardCache, writeDashboardCache } from './cacheService'
import { fetchEspnMatchData } from './espnService'
import { fetchTransfermarktInjuries } from './transfermarktService'

const CACHE_TTL_MS = 15 * 60 * 1000

function isCacheFresh(cached: DashboardData): boolean {
  if (!cached.updatedAt) return false
  const updatedMs = Date.parse(cached.updatedAt)
  if (Number.isNaN(updatedMs)) return false
  const hasAnyValidSource =
    cached.sources.espn !== 'error' || cached.sources.transfermarkt !== 'error'
  return hasAnyValidSource && Date.now() - updatedMs < CACHE_TTL_MS
}

export async function getDashboardData(forceRefresh = false): Promise<DashboardData> {
  const cached = await readDashboardCache()

  if (!forceRefresh && cached && isCacheFresh(cached)) {
    return {
      ...cached,
      sources: {
        espn: cached.sources.espn === 'error' ? 'error' : 'cached',
        transfermarkt: cached.sources.transfermarkt === 'error' ? 'error' : 'cached'
      }
    }
  }

  const [espnResult, tmResult] = await Promise.allSettled([
    fetchEspnMatchData(),
    fetchTransfermarktInjuries()
  ])

  const errors: string[] = []
  let espnStatus: DataSourceStatus
  let transfermarktStatus: DataSourceStatus

  let nextMatch = cached?.nextMatch ?? null
  let lastMatch = cached?.lastMatch ?? null
  let injuries = cached?.injuries ?? []

  if (espnResult.status === 'fulfilled') {
    nextMatch = espnResult.value.nextMatch
    lastMatch = espnResult.value.lastMatch
    espnStatus = 'live'
  } else {
    console.error('[footballService] ESPN fetch failed:', espnResult.reason)
    errors.push('Не вдалося оновити дані матчів із ESPN.')
    const hasCachedMatches = Boolean(cached && (cached.nextMatch || cached.lastMatch))
    espnStatus = hasCachedMatches ? 'cached' : 'error'
  }

  if (tmResult.status === 'fulfilled') {
    injuries = tmResult.value
    transfermarktStatus = 'live'
  } else {
    console.error('[footballService] Transfermarkt fetch failed:', tmResult.reason)
    errors.push('Не вдалося оновити дані лазарету з Transfermarkt.')
    const hasCachedInjuries = Boolean(cached && cached.sources.transfermarkt !== 'error')
    transfermarktStatus = hasCachedInjuries ? 'cached' : 'error'
  }

  const anyLiveSuccess = espnStatus === 'live' || transfermarktStatus === 'live'
  const updatedAt = anyLiveSuccess ? new Date().toISOString() : (cached?.updatedAt ?? null)

  const dashboardData: DashboardData = {
    nextMatch,
    injuries,
    lastMatch,
    updatedAt,
    sources: {
      espn: espnStatus,
      transfermarkt: transfermarktStatus
    },
    errors
  }

  if (anyLiveSuccess) {
    await writeDashboardCache(dashboardData)
  }

  return dashboardData
}
