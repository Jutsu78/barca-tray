import { app } from 'electron'
import { mkdir, readFile, writeFile } from 'fs/promises'
import { dirname, join } from 'path'
import type {
  BracketRound,
  BracketTeam,
  BracketTie,
  DataSourceStatus,
  StandingRow,
  StandingZone,
  TournamentData,
  TournamentId,
  TournamentsPayload
} from '../../shared/football'
import { BARCA_TEAM_ID, extractTeamLogo, localizeTeamName } from './espnService'
import type { EspnTeamRef } from './espnService'

const CACHE_FILENAME = 'barca-tournaments-cache.json'
const CACHE_SCHEMA_VERSION = 2
const CACHE_TTL_MS = 30 * 60 * 1000
const ESPN_STANDINGS_BASE = 'https://site.api.espn.com/apis/v2/sports/soccer'
const ESPN_SCOREBOARD_BASE = 'https://site.api.espn.com/apis/site/v2/sports/soccer'

const REQUEST_HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json'
}

interface StoredTournamentsCache {
  schemaVersion: number
  payload: TournamentsPayload
}

interface SeasonInfo {
  startYear: number
  endYear: number
  seasonLabel: string
}

interface EspnStandingStat {
  name?: string
  value?: number
  displayValue?: string
}

interface EspnStandingNote {
  rank?: number
  color?: string
  description?: string
}

interface EspnStandingEntry {
  team?: EspnTeamRef
  note?: EspnStandingNote
  stats?: EspnStandingStat[]
}

interface EspnStandingsResponse {
  children?: Array<{
    name?: string
    standings?: {
      seasonDisplayName?: string
      entries?: EspnStandingEntry[]
    }
  }>
}

interface EspnSeriesCompetitor {
  id?: string
  winner?: boolean
  aggregateScore?: number
}

interface EspnScoreboardCompetitor {
  id?: string
  homeAway?: 'home' | 'away'
  team?: EspnTeamRef
  score?: string
  shootoutScore?: number
  winner?: boolean
  advance?: boolean
}

interface EspnScoreboardCompetition {
  date?: string
  status?: {
    type?: {
      state?: string
      completed?: boolean
      shortDetail?: string
    }
  }
  leg?: {
    value?: number
    displayValue?: string
  }
  series?: {
    completed?: boolean
    totalCompetitions?: number
    competitors?: EspnSeriesCompetitor[]
  }
  competitors?: EspnScoreboardCompetitor[]
}

interface EspnScoreboardEvent {
  id?: string
  date?: string
  name?: string
  season?: {
    year?: number
    type?: number
    slug?: string
  }
  competitions?: EspnScoreboardCompetition[]
}

interface EspnScoreboardResponse {
  events?: EspnScoreboardEvent[]
}

const ROUND_CONFIG: Record<string, { name: string; order: number }> = {
  'round-of-32': { name: '1/16 фіналу', order: 1 },
  'knockout-round-playoffs': { name: 'Стикові матчі', order: 2 },
  'round-of-16': { name: '1/8 фіналу', order: 3 },
  quarterfinals: { name: 'Чвертьфінал', order: 4 },
  semifinals: { name: 'Півфінал', order: 5 },
  final: { name: 'Фінал', order: 6 }
}

const EUROPEAN_ZONES: ReadonlySet<StandingZone> = new Set(['ucl', 'ucl-playoff', 'uel', 'uecl'])

function getCurrentSeasonInfo(now = new Date()): SeasonInfo {
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth() + 1
  const startYear = month >= 7 ? year : year - 1
  const endYear = startYear + 1
  return {
    startYear,
    endYear,
    seasonLabel: `${startYear}/${String(endYear).slice(-2)}`
  }
}

function getCacheFilePath(): string {
  return join(app.getPath('userData'), CACHE_FILENAME)
}

function isValidPayload(value: unknown): value is TournamentsPayload {
  if (typeof value !== 'object' || value === null) return false
  const rec = value as Record<string, unknown>
  if (!Array.isArray(rec.tournaments) || !Array.isArray(rec.errors)) return false
  if (rec.updatedAt !== null && typeof rec.updatedAt !== 'string') return false
  return rec.tournaments.length > 0
}

function isStoredCache(value: unknown): value is StoredTournamentsCache {
  if (typeof value !== 'object' || value === null) return false
  const rec = value as Record<string, unknown>
  return rec.schemaVersion === CACHE_SCHEMA_VERSION && isValidPayload(rec.payload)
}

async function readTournamentsCache(): Promise<TournamentsPayload | null> {
  try {
    const raw = await readFile(getCacheFilePath(), 'utf-8')
    const parsed: unknown = JSON.parse(raw)
    return isStoredCache(parsed) ? parsed.payload : null
  } catch {
    return null
  }
}

async function writeTournamentsCache(payload: TournamentsPayload): Promise<void> {
  try {
    const filePath = getCacheFilePath()
    const envelope: StoredTournamentsCache = {
      schemaVersion: CACHE_SCHEMA_VERSION,
      payload
    }
    await mkdir(dirname(filePath), { recursive: true })
    await writeFile(filePath, JSON.stringify(envelope, null, 2), 'utf-8')
  } catch (error) {
    console.error('[tournamentsService] Failed to write cache:', error)
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: REQUEST_HEADERS,
    signal: AbortSignal.timeout(14_000)
  })
  if (!response.ok) {
    throw new Error(`ESPN HTTP ${response.status} for ${url}`)
  }
  return (await response.json()) as T
}

function getStandingStat(stats: EspnStandingStat[] | undefined, name: string): number {
  const found = stats?.find((s) => s.name === name)
  if (!found) return 0
  if (typeof found.value === 'number' && Number.isFinite(found.value)) return found.value
  if (typeof found.displayValue === 'string') {
    const parsed = Number.parseFloat(found.displayValue)
    return Number.isNaN(parsed) ? 0 : parsed
  }
  return 0
}

function parseForm(stats: EspnStandingStat[] | undefined): ('W' | 'D' | 'L')[] | undefined {
  const formStat = stats?.find((s) => s.name === 'form' || s.name === 'recentForm')
  const raw = formStat?.displayValue?.trim().toUpperCase()
  if (!raw) return undefined
  const tokens = raw
    .split('')
    .filter((ch): ch is 'W' | 'D' | 'L' => ch === 'W' || ch === 'D' || ch === 'L')
  return tokens.length > 0 ? tokens.slice(-5) : undefined
}

function isMalformedNoteColor(color?: string): boolean {
  return typeof color === 'string' && color.trim().startsWith('##')
}

function mapLaLigaZone(
  rank: number,
  note: EspnStandingNote | undefined,
  hasAnyNotes: boolean
): StandingZone {
  if (note && !isMalformedNoteColor(note.color)) {
    const desc = (note.description ?? '').toLowerCase()
    if (desc.includes('champions league') && rank <= 5) return 'ucl'
    if (desc.includes('europa league') && rank >= 5 && rank <= 7) return 'uel'
    if (desc.includes('conference league') && rank >= 6 && rank <= 8) return 'uecl'
    if (desc.includes('relegation') && rank >= 18) return 'relegation'
  }

  if (!hasAnyNotes) {
    if (rank <= 4) return 'ucl'
    if (rank === 5) return 'uel'
    if (rank === 6) return 'uecl'
    if (rank >= 18) return 'relegation'
  }

  return 'none'
}

function mapUclZone(rank: number, noteDesc: string | undefined): StandingZone {
  const desc = (noteDesc ?? '').toLowerCase()
  if (desc.includes('round of 16')) return 'ucl'
  if (desc.includes('playoff')) return 'ucl-playoff'
  if (desc.includes('eliminated')) return 'eliminated'

  if (rank <= 8) return 'ucl'
  if (rank <= 24) return 'ucl-playoff'
  return 'eliminated'
}

function enforceContiguousLaLigaZones(rows: StandingRow[]): StandingRow[] {
  let europeanCutoffReached = false

  return rows.map((row) => {
    if (EUROPEAN_ZONES.has(row.zone)) {
      if (europeanCutoffReached) {
        return { ...row, zone: 'none' }
      }
      return row
    }

    if (row.zone === 'none') {
      europeanCutoffReached = true
    }

    return row
  })
}

function parseStandingsEntries(
  response: EspnStandingsResponse,
  competition: 'laliga' | 'ucl'
): StandingRow[] {
  const entries = response.children?.[0]?.standings?.entries ?? []
  const hasAnyNotes = entries.some((e) => Boolean(e.note?.description))

  const rows = entries
    .map((entry, idx) => {
      const stats = entry.stats
      const rank = Math.round(getStandingStat(stats, 'rank')) || idx + 1
      const teamId = entry.team?.id ?? `team-${rank}`
      const teamName = localizeTeamName(entry.team)
      const isBarca = teamId === BARCA_TEAM_ID || teamName === 'ФК Барселона'
      const zone =
        competition === 'laliga'
          ? mapLaLigaZone(rank, entry.note, hasAnyNotes)
          : mapUclZone(rank, entry.note?.description)

      return {
        rank,
        teamId,
        teamName,
        logoUrl: extractTeamLogo(entry.team),
        isBarca,
        played: Math.round(getStandingStat(stats, 'gamesPlayed')),
        won: Math.round(getStandingStat(stats, 'wins')),
        drawn: Math.round(getStandingStat(stats, 'ties')),
        lost: Math.round(getStandingStat(stats, 'losses')),
        goalsFor: Math.round(getStandingStat(stats, 'pointsFor')),
        goalsAgainst: Math.round(getStandingStat(stats, 'pointsAgainst')),
        goalDiff: Math.round(getStandingStat(stats, 'pointDifferential')),
        points: Math.round(getStandingStat(stats, 'points')),
        zone,
        form: parseForm(stats)
      }
    })
    .sort((a, b) => a.rank - b.rank)

  return competition === 'laliga' ? enforceContiguousLaLigaZones(rows) : rows
}

function formatShortDate(iso?: string): string {
  if (!iso) return 'Дата уточнюється'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Дата уточнюється'
  return new Intl.DateTimeFormat('uk-UA', {
    day: 'numeric',
    month: 'short'
  }).format(date)
}

function formatDateTime(iso?: string): string {
  if (!iso) return 'Дата уточнюється'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Дата уточнюється'
  return new Intl.DateTimeFormat('uk-UA', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

function mapEventStatus(state?: string, completed?: boolean): 'scheduled' | 'live' | 'completed' {
  if (completed || state === 'post') return 'completed'
  if (state === 'in') return 'live'
  return 'scheduled'
}

function parseNumericScore(raw?: string): number {
  const n = Number.parseInt(raw ?? '', 10)
  return Number.isNaN(n) ? 0 : n
}

function makeBracketTeam(
  comp: EspnScoreboardCompetitor | undefined,
  score: string | undefined,
  isWinner: boolean | undefined
): BracketTeam {
  const teamId = comp?.team?.id
  const name = comp?.team ? localizeTeamName(comp.team) : 'Очікується'
  const isBarca = teamId === BARCA_TEAM_ID || name === 'ФК Барселона'
  return {
    teamId,
    name,
    logoUrl: extractTeamLogo(comp?.team),
    isBarca,
    score,
    isWinner
  }
}

function buildSingleLegTie(event: EspnScoreboardEvent, fallbackId: string): BracketTie {
  const comp = event.competitions?.[0]
  const competitors = comp?.competitors ?? []
  const homeComp = competitors.find((c) => c.homeAway === 'home') ?? competitors[0]
  const awayComp = competitors.find((c) => c.homeAway === 'away') ?? competitors[1]

  const status = mapEventStatus(comp?.status?.type?.state, comp?.status?.type?.completed)
  const showScore = status === 'completed' || status === 'live'

  const homeScore = showScore ? (homeComp?.score ?? '0') : undefined
  const awayScore = showScore ? (awayComp?.score ?? '0') : undefined

  const homeWinner =
    status === 'completed' ? Boolean(homeComp?.winner || homeComp?.advance) : undefined
  const awayWinner =
    status === 'completed' ? Boolean(awayComp?.winner || awayComp?.advance) : undefined

  let legSummary: string | undefined
  if (
    status === 'completed' &&
    typeof homeComp?.shootoutScore === 'number' &&
    typeof awayComp?.shootoutScore === 'number'
  ) {
    legSummary = `Пенальті: ${homeComp.shootoutScore}:${awayComp.shootoutScore}`
  }

  const dateLabel =
    status === 'live'
      ? 'Наживо'
      : status === 'completed'
        ? formatShortDate(comp?.date ?? event.date)
        : formatDateTime(comp?.date ?? event.date)

  const home = makeBracketTeam(homeComp, homeScore, homeWinner)
  const away = makeBracketTeam(awayComp, awayScore, awayWinner)

  return {
    id: event.id ?? fallbackId,
    status,
    dateLabel,
    legSummary,
    home,
    away,
    isBarcaTie: home.isBarca || away.isBarca
  }
}

function buildTwoLeggedTie(events: EspnScoreboardEvent[], tieKey: string): BracketTie {
  const sorted = [...events].sort((a, b) => {
    const legA = a.competitions?.[0]?.leg?.value ?? 0
    const legB = b.competitions?.[0]?.leg?.value ?? 0
    if (legA !== legB) return legA - legB
    return Date.parse(a.date ?? '') - Date.parse(b.date ?? '')
  })

  const leg1 = sorted[0]
  const leg2 = sorted[1]
  const c1 = leg1.competitions?.[0]
  const c2 = leg2?.competitions?.[0]

  const leg1Home = c1?.competitors?.find((c) => c.homeAway === 'home') ?? c1?.competitors?.[0]
  const leg1Away = c1?.competitors?.find((c) => c.homeAway === 'away') ?? c1?.competitors?.[1]
  const teamAId = leg1Home?.team?.id
  const teamBId = leg1Away?.team?.id

  const s1 = mapEventStatus(c1?.status?.type?.state, c1?.status?.type?.completed)
  const s2 = c2 ? mapEventStatus(c2.status?.type?.state, c2.status?.type?.completed) : 'scheduled'

  let status: 'scheduled' | 'live' | 'completed' = 'scheduled'
  if (s1 === 'live' || s2 === 'live') status = 'live'
  else if (c2?.series?.completed || (s1 === 'completed' && s2 === 'completed')) status = 'completed'

  const scoreForTeamInLeg = (
    comp: EspnScoreboardCompetition | undefined,
    teamId: string | undefined
  ): number => {
    const found = comp?.competitors?.find((c) => c.team?.id === teamId)
    return parseNumericScore(found?.score)
  }

  const seriesA = c2?.series?.competitors?.find((c) => c.id === teamAId)
  const seriesB = c2?.series?.competitors?.find((c) => c.id === teamBId)

  const leg1A = scoreForTeamInLeg(c1, teamAId)
  const leg1B = scoreForTeamInLeg(c1, teamBId)
  const leg2A = c2 ? scoreForTeamInLeg(c2, teamAId) : 0
  const leg2B = c2 ? scoreForTeamInLeg(c2, teamBId) : 0

  const anyStarted = s1 !== 'scheduled' || s2 !== 'scheduled'
  let aggA: string | undefined
  let aggB: string | undefined

  if (anyStarted) {
    const totalA =
      typeof seriesA?.aggregateScore === 'number'
        ? seriesA.aggregateScore
        : (s1 !== 'scheduled' ? leg1A : 0) + (s2 !== 'scheduled' ? leg2A : 0)
    const totalB =
      typeof seriesB?.aggregateScore === 'number'
        ? seriesB.aggregateScore
        : (s1 !== 'scheduled' ? leg1B : 0) + (s2 !== 'scheduled' ? leg2B : 0)
    aggA = String(totalA)
    aggB = String(totalB)
  }

  let winnerA: boolean | undefined
  let winnerB: boolean | undefined
  if (status === 'completed') {
    const comp2A = c2?.competitors?.find((c) => c.team?.id === teamAId)
    const comp2B = c2?.competitors?.find((c) => c.team?.id === teamBId)
    winnerA = Boolean(seriesA?.winner || comp2A?.advance)
    winnerB = Boolean(seriesB?.winner || comp2B?.advance)
    if (!winnerA && !winnerB && aggA !== undefined && aggB !== undefined) {
      const numA = Number.parseInt(aggA, 10)
      const numB = Number.parseInt(aggB, 10)
      winnerA = numA > numB
      winnerB = numB > numA
    }
  }

  const legParts: string[] = []
  if (s1 !== 'scheduled') {
    legParts.push(`1-й матч: ${leg1A}:${leg1B}`)
  } else {
    legParts.push(`1-й: ${formatShortDate(c1?.date ?? leg1.date)}`)
  }
  if (leg2) {
    if (s2 !== 'scheduled') {
      legParts.push(`2-й матч: ${leg2A}:${leg2B}`)
    } else {
      legParts.push(`2-й: ${formatShortDate(c2?.date ?? leg2.date)}`)
    }
  }

  const dateLabel =
    status === 'live'
      ? 'Наживо'
      : status === 'completed'
        ? 'Загальний рахунок'
        : formatShortDate(c1?.date ?? leg1.date)

  const home = makeBracketTeam(leg1Home, aggA, winnerA)
  const away = makeBracketTeam(leg1Away, aggB, winnerB)

  return {
    id: tieKey,
    status,
    dateLabel,
    legSummary: legParts.join(' • '),
    home,
    away,
    isBarcaTie: home.isBarca || away.isBarca
  }
}

function groupEventsIntoRounds(
  events: EspnScoreboardEvent[],
  allowedSlugs: ReadonlySet<string>
): BracketRound[] {
  const byRound = new Map<string, EspnScoreboardEvent[]>()

  for (const ev of events) {
    const slug = ev.season?.slug?.toLowerCase() ?? ''
    if (!slug || !allowedSlugs.has(slug)) continue
    const list = byRound.get(slug) ?? []
    list.push(ev)
    byRound.set(slug, list)
  }

  const rounds: BracketRound[] = []

  for (const [slug, roundEvents] of byRound.entries()) {
    const config = ROUND_CONFIG[slug]
    if (!config) continue

    const tieGroups = new Map<string, EspnScoreboardEvent[]>()
    roundEvents.forEach((ev, idx) => {
      const comp = ev.competitions?.[0]
      const ids = (comp?.competitors ?? [])
        .map((c) => c.team?.id)
        .filter((id): id is string => Boolean(id))
        .sort()
      const isMultiLeg =
        Boolean(comp?.series?.totalCompetitions && comp.series.totalCompetitions > 1) ||
        Boolean(comp?.leg?.value)
      const key =
        isMultiLeg && ids.length === 2
          ? `${slug}-${ids[0]}-${ids[1]}`
          : `${slug}-single-${ev.id ?? idx}`
      const group = tieGroups.get(key) ?? []
      group.push(ev)
      tieGroups.set(key, group)
    })

    const ties: BracketTie[] = []
    for (const [key, group] of tieGroups.entries()) {
      const comp0 = group[0].competitions?.[0]
      const isTwoLegged =
        group.length > 1 ||
        Boolean(comp0?.series?.totalCompetitions && comp0.series.totalCompetitions > 1) ||
        Boolean(comp0?.leg?.value)
      ties.push(isTwoLegged ? buildTwoLeggedTie(group, key) : buildSingleLegTie(group[0], key))
    }

    ties.sort((a, b) => {
      if (a.isBarcaTie !== b.isBarcaTie) return a.isBarcaTie ? -1 : 1
      return a.id.localeCompare(b.id)
    })

    rounds.push({
      id: slug,
      name: config.name,
      order: config.order,
      ties
    })
  }

  return rounds.sort((a, b) => a.order - b.order)
}

function dedupeEventsBySeason(
  responses: EspnScoreboardResponse[],
  seasonStartYear: number
): EspnScoreboardEvent[] {
  const seen = new Map<string, EspnScoreboardEvent>()
  for (const res of responses) {
    for (const ev of res.events ?? []) {
      if (ev.season?.year !== seasonStartYear) continue
      const key = ev.id ?? `${ev.date ?? ''}-${ev.name ?? ''}`
      if (!seen.has(key)) {
        seen.set(key, ev)
      }
    }
  }
  return Array.from(seen.values())
}

async function fetchLaLiga(season: SeasonInfo): Promise<TournamentData> {
  const data = await fetchJson<EspnStandingsResponse>(`${ESPN_STANDINGS_BASE}/esp.1/standings`)
  const standings = parseStandingsEntries(data, 'laliga')
  return {
    id: 'laliga',
    name: 'Ла Ліга',
    seasonLabel: season.seasonLabel,
    hasTable: true,
    hasBracket: false,
    standings,
    rounds: [],
    status: 'live'
  }
}

async function fetchChampionsLeague(season: SeasonInfo): Promise<TournamentData> {
  const [standingsRes, knockoutsRes] = await Promise.all([
    fetchJson<EspnStandingsResponse>(`${ESPN_STANDINGS_BASE}/uefa.champions/standings`),
    fetchJson<EspnScoreboardResponse>(
      `${ESPN_SCOREBOARD_BASE}/uefa.champions/scoreboard?dates=${season.endYear}&limit=250`
    ).catch((): EspnScoreboardResponse => ({ events: [] }))
  ])

  const standings = parseStandingsEntries(standingsRes, 'ucl')
  const knockoutEvents = dedupeEventsBySeason([knockoutsRes], season.startYear)
  const allowedUclSlugs = new Set([
    'knockout-round-playoffs',
    'round-of-16',
    'quarterfinals',
    'semifinals',
    'final'
  ])
  const rounds = groupEventsIntoRounds(knockoutEvents, allowedUclSlugs)

  return {
    id: 'ucl',
    name: 'Ліга чемпіонів УЄФА',
    seasonLabel: season.seasonLabel,
    hasTable: true,
    hasBracket: true,
    standings,
    rounds,
    status: 'live'
  }
}

async function fetchCopaDelRey(season: SeasonInfo): Promise<TournamentData> {
  const [decRes, nextYearRes] = await Promise.all([
    fetchJson<EspnScoreboardResponse>(
      `${ESPN_SCOREBOARD_BASE}/esp.copa_del_rey/scoreboard?dates=${season.startYear}12&limit=200`
    ),
    fetchJson<EspnScoreboardResponse>(
      `${ESPN_SCOREBOARD_BASE}/esp.copa_del_rey/scoreboard?dates=${season.endYear}&limit=200`
    )
  ])

  const events = dedupeEventsBySeason([decRes, nextYearRes], season.startYear)
  const allowedCopaSlugs = new Set([
    'round-of-32',
    'round-of-16',
    'quarterfinals',
    'semifinals',
    'final'
  ])
  const rounds = groupEventsIntoRounds(events, allowedCopaSlugs)

  return {
    id: 'copa-del-rey',
    name: 'Кубок Іспанії',
    seasonLabel: season.seasonLabel,
    hasTable: false,
    hasBracket: true,
    standings: [],
    rounds,
    status: 'live'
  }
}

async function fetchSupercopa(season: SeasonInfo): Promise<TournamentData> {
  const [startYearRes, endYearRes] = await Promise.all([
    fetchJson<EspnScoreboardResponse>(
      `${ESPN_SCOREBOARD_BASE}/esp.super_cup/scoreboard?dates=${season.startYear}&limit=50`
    ),
    fetchJson<EspnScoreboardResponse>(
      `${ESPN_SCOREBOARD_BASE}/esp.super_cup/scoreboard?dates=${season.endYear}&limit=50`
    )
  ])

  const events = dedupeEventsBySeason([startYearRes, endYearRes], season.startYear)
  const rounds = groupEventsIntoRounds(events, new Set(['semifinals', 'final']))

  const hasSemis = rounds.some((r) => r.id === 'semifinals' && r.ties.length > 0)
  const hasFinal = rounds.some((r) => r.id === 'final')
  if (hasSemis && !hasFinal) {
    rounds.push({
      id: 'final',
      name: 'Фінал',
      order: 6,
      ties: [
        {
          id: `supercopa-${season.startYear}-final-tbd`,
          status: 'scheduled',
          dateLabel: 'Очікується після півфіналів',
          home: { name: 'Переможець півфіналу 1', isBarca: false },
          away: { name: 'Переможець півфіналу 2', isBarca: false },
          isBarcaTie: false
        }
      ]
    })
  }

  return {
    id: 'supercopa',
    name: 'Суперкубок Іспанії',
    seasonLabel: season.seasonLabel,
    hasTable: false,
    hasBracket: true,
    standings: [],
    rounds,
    status: 'live'
  }
}

function createErrorTournament(
  id: TournamentId,
  name: string,
  seasonLabel: string,
  hasTable: boolean,
  hasBracket: boolean
): TournamentData {
  return {
    id,
    name,
    seasonLabel,
    hasTable,
    hasBracket,
    standings: [],
    rounds: [],
    status: 'error'
  }
}

function isCacheFresh(cached: TournamentsPayload): boolean {
  if (!cached.updatedAt) return false
  const updatedMs = Date.parse(cached.updatedAt)
  if (Number.isNaN(updatedMs)) return false
  const hasAnyValid = cached.tournaments.some((t) => t.status !== 'error')
  return hasAnyValid && Date.now() - updatedMs < CACHE_TTL_MS
}

export async function getTournamentsData(forceRefresh = false): Promise<TournamentsPayload> {
  const cached = await readTournamentsCache()

  if (!forceRefresh && cached && isCacheFresh(cached)) {
    return {
      ...cached,
      tournaments: cached.tournaments.map((t) => ({
        ...t,
        status: t.status === 'error' ? 'error' : 'cached'
      }))
    }
  }

  const season = getCurrentSeasonInfo()
  const specs: Array<{
    id: TournamentId
    name: string
    hasTable: boolean
    hasBracket: boolean
    fetcher: () => Promise<TournamentData>
  }> = [
    {
      id: 'laliga',
      name: 'Ла Ліга',
      hasTable: true,
      hasBracket: false,
      fetcher: () => fetchLaLiga(season)
    },
    {
      id: 'ucl',
      name: 'Ліга чемпіонів УЄФА',
      hasTable: true,
      hasBracket: true,
      fetcher: () => fetchChampionsLeague(season)
    },
    {
      id: 'copa-del-rey',
      name: 'Кубок Іспанії',
      hasTable: false,
      hasBracket: true,
      fetcher: () => fetchCopaDelRey(season)
    },
    {
      id: 'supercopa',
      name: 'Суперкубок Іспанії',
      hasTable: false,
      hasBracket: true,
      fetcher: () => fetchSupercopa(season)
    }
  ]

  const results = await Promise.allSettled(specs.map((spec) => spec.fetcher()))
  const errors: string[] = []
  const tournaments: TournamentData[] = []
  let anyLiveSuccess = false

  results.forEach((result, idx) => {
    const spec = specs[idx]
    if (result.status === 'fulfilled') {
      tournaments.push(result.value)
      anyLiveSuccess = true
      return
    }

    console.error(`[tournamentsService] Failed to fetch ${spec.id}:`, result.reason)
    errors.push(`Не вдалося оновити турнір «${spec.name}».`)

    const cachedItem = cached?.tournaments.find((t) => t.id === spec.id && t.status !== 'error')
    if (cachedItem) {
      tournaments.push({ ...cachedItem, status: 'cached' as DataSourceStatus })
    } else {
      tournaments.push(
        createErrorTournament(
          spec.id,
          spec.name,
          season.seasonLabel,
          spec.hasTable,
          spec.hasBracket
        )
      )
    }
  })

  const payload: TournamentsPayload = {
    tournaments,
    updatedAt: anyLiveSuccess ? new Date().toISOString() : (cached?.updatedAt ?? null),
    errors
  }

  if (anyLiveSuccess) {
    await writeTournamentsCache(payload)
  }

  return payload
}
