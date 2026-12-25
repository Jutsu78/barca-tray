import type {
  LastMatchData,
  MatchEvent,
  MatchPrediction,
  MatchStat,
  NextMatchData,
  PlayerLineup,
  TeamLineup,
  TimelineEvent,
  TimelineEventType
} from '../../shared/football'

export const BARCA_TEAM_ID = '83'
const ESPN_BASE_URL = 'https://site.api.espn.com/apis/site/v2/sports/soccer'
const ESPN_UPCOMING_URL = `${ESPN_BASE_URL}/all/teams/${BARCA_TEAM_ID}/schedule?fixture=true`
const ESPN_RESULTS_URL = `${ESPN_BASE_URL}/all/teams/${BARCA_TEAM_ID}/schedule`

const REQUEST_HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json'
}

export interface EspnLogoRef {
  href?: string
}

export interface EspnTeamRef {
  id?: string
  displayName?: string
  shortDisplayName?: string
  name?: string
  logo?: string
  logos?: EspnLogoRef[]
}

interface EspnScoreObject {
  value?: number
  displayValue?: string
}

interface EspnCompetitor {
  id?: string
  homeAway?: 'home' | 'away'
  team?: EspnTeamRef
  score?: string | number | EspnScoreObject
}

interface EspnVenue {
  fullName?: string
  address?: {
    city?: string
    country?: string
  }
}

interface EspnStatus {
  type?: {
    completed?: boolean
    state?: string
  }
}

interface EspnLeague {
  name?: string
  shortName?: string
  slug?: string
}

interface EspnCompetition {
  id?: string
  date?: string
  venue?: EspnVenue
  status?: EspnStatus
  competitors?: EspnCompetitor[]
  details?: EspnHeaderDetail[]
}

interface EspnEvent {
  id?: string
  date?: string
  league?: EspnLeague
  competitions?: EspnCompetition[]
}

interface EspnScheduleResponse {
  events?: EspnEvent[]
}

interface EspnAthleteRef {
  id?: string
  displayName?: string
  shortName?: string
}

interface EspnRosterPlayer {
  starter?: boolean
  jersey?: string
  formationPlace?: string
  athlete?: EspnAthleteRef
  position?: {
    abbreviation?: string
    name?: string
  }
}

interface EspnRosterEntry {
  homeAway?: 'home' | 'away'
  formation?: string
  team?: EspnTeamRef
  roster?: EspnRosterPlayer[]
}

interface EspnClock {
  value?: number
  displayValue?: string
}

interface EspnParticipant {
  athlete?: EspnAthleteRef
}

interface EspnKeyEvent {
  id?: string
  scoringPlay?: boolean
  type?: {
    text?: string
    type?: string
  }
  clock?: EspnClock
  team?: EspnTeamRef
  participants?: EspnParticipant[]
}

interface EspnHeaderDetail {
  scoringPlay?: boolean
  ownGoal?: boolean
  penaltyKick?: boolean
  clock?: EspnClock
  team?: EspnTeamRef
  participants?: EspnParticipant[]
}

interface EspnBoxscoreStat {
  name?: string
  displayValue?: string
  label?: string
}

interface EspnBoxscoreTeam {
  homeAway?: 'home' | 'away'
  team?: EspnTeamRef
  statistics?: EspnBoxscoreStat[]
}

interface EspnOddsTeam {
  moneyLine?: number
  favorite?: boolean
}

interface EspnOddsEntry {
  homeTeamOdds?: EspnOddsTeam
  awayTeamOdds?: EspnOddsTeam
  drawOdds?: {
    moneyLine?: number
  }
}

interface EspnLastFiveTeam {
  team?: EspnTeamRef
  events?: Array<{
    gameResult?: string
  }>
}

interface EspnSummaryResponse {
  header?: {
    league?: EspnLeague
    competitions?: EspnCompetition[]
  }
  gameInfo?: {
    venue?: EspnVenue
  }
  rosters?: EspnRosterEntry[]
  keyEvents?: EspnKeyEvent[]
  boxscore?: {
    teams?: EspnBoxscoreTeam[]
  }
  odds?: EspnOddsEntry[]
  pickcenter?: EspnOddsEntry[]
  lastFiveGames?: EspnLastFiveTeam[]
}

interface RosterMetaLookup {
  byId: Map<string, string>
  byName: Map<string, string>
}

export interface EspnFetchResult {
  nextMatch: NextMatchData | null
  lastMatch: LastMatchData | null
}

const COMPETITION_SLUG_MAP: Record<string, string> = {
  'esp.1': 'Ла Ліга',
  'uefa.champions': 'Ліга чемпіонів УЄФА',
  'uefa.europa': 'Ліга Європи УЄФА',
  'uefa.europa.conf': 'Ліга конференцій УЄФА',
  'esp.copa_del_rey': 'Кубок Іспанії',
  'esp.super_cup': 'Суперкубок Іспанії',
  'uefa.super_cup': 'Суперкубок УЄФА',
  'club.friendly': 'Товариський матч',
  'fifa.cwc': 'Клубний чемпіонат світу'
}

const TEAM_NAME_MAP: Record<string, string> = {
  Barcelona: 'ФК Барселона',
  'FC Barcelona': 'ФК Барселона',
  'Real Madrid': 'Реал Мадрид',
  'Atlético Madrid': 'Атлетіко Мадрид',
  Espanyol: 'Еспаньйол',
  'Real Sociedad': 'Реал Сосьєдад',
  'Athletic Club': 'Атлетік Більбао',
  Sevilla: 'Севілья',
  Valencia: 'Валенсія',
  Villarreal: 'Вільярреал',
  'Real Betis': 'Реал Бетіс',
  Girona: 'Жирона',
  Osasuna: 'Осасуна',
  'Celta Vigo': 'Сельта',
  Getafe: 'Хетафе',
  Mallorca: 'Мальорка',
  'Rayo Vallecano': 'Райо Вальєкано',
  Alavés: 'Алавес',
  'Deportivo Alavés': 'Алавес',
  Leganés: 'Леганес',
  'Las Palmas': 'Лас-Пальмас',
  'Real Valladolid': 'Вальядолід',
  Elche: 'Ельче',
  Levante: 'Леванте',
  Almería: 'Альмерія',
  Cádiz: 'Кадіс',
  Granada: 'Гранада',
  'Real Oviedo': 'Реал Ов’єдо',
  'Racing Santander': 'Расінг Сантандер',
  'Sporting Gijón': 'Спортінг Хіхон',
  Málaga: 'Малага',
  'Real Zaragoza': 'Реал Сарагоса',
  Eibar: 'Ейбар',
  Tenerife: 'Тенерифе',
  Deportivo: 'Депортіво',
  'Deportivo La Coruña': 'Депортіво',
  Albacete: 'Альбасете',
  Antequera: 'Антекера',
  'Antequera CF': 'Антекера',
  Arosa: 'Ароса',
  'CE Europa': 'СЕ Європа',
  Castellón: 'Кастельйон',
  'FC Andorra': 'Андорра',
  'FC Cartagena': 'Картахена',
  Mirandés: 'Мірандес',
  'Rayo Majadahonda': 'Райо Махадаонда',
  'Real Ávila': 'Реал Авіла',
  'Reus FC Reddis': 'Реус Реддіс',
  'Sant Andreu': 'Сант-Андреу',
  'Zamora CF': 'Самора',
  'Manchester City': 'Манчестер Сіті',
  'Manchester United': 'Манчестер Юнайтед',
  Liverpool: 'Ліверпуль',
  Arsenal: 'Арсенал',
  Chelsea: 'Челсі',
  'Tottenham Hotspur': 'Тоттенгем',
  'Newcastle United': 'Ньюкасл Юнайтед',
  'Aston Villa': 'Астон Вілла',
  'Bayern Munich': 'Баварія',
  'Borussia Dortmund': 'Боруссія Дортмунд',
  'Bayer Leverkusen': 'Баєр Леверкузен',
  'RB Leipzig': 'РБ Лейпциг',
  'Eintracht Frankfurt': 'Айнтрахт Франкфурт',
  'VfB Stuttgart': 'Штутгарт',
  'Paris Saint-Germain': 'ПСЖ',
  'AS Monaco': 'Монако',
  Lille: 'Лілль',
  Lens: 'Ланс',
  Marseille: 'Марсель',
  Lyon: 'Ліон',
  Brest: 'Брест',
  Internazionale: 'Інтер',
  Inter: 'Інтер',
  'AC Milan': 'Мілан',
  Juventus: 'Ювентус',
  Napoli: 'Наполі',
  Atalanta: 'Аталанта',
  'AS Roma': 'Рома',
  Lazio: 'Лаціо',
  Bologna: 'Болонья',
  Fiorentina: 'Фіорентина',
  Como: 'Комо',
  Benfica: 'Бенфіка',
  'Sporting CP': 'Спортінг Лісабон',
  'FC Porto': 'Порту',
  Ajax: 'Аякс',
  'PSV Eindhoven': 'ПСВ',
  Feyenoord: 'Феєнорд',
  'Feyenoord Rotterdam': 'Феєнорд',
  'Club Brugge': 'Брюгге',
  Galatasaray: 'Галатасарай',
  Fenerbahce: 'Фенербахче',
  Olympiacos: 'Олімпіакос',
  'AEK Athens': 'АЕК Афіни',
  Celtic: 'Селтік',
  Rangers: 'Рейнджерс',
  'Shakhtar Donetsk': 'Шахтар Донецьк',
  'Dynamo Kyiv': 'Динамо Київ',
  'Red Bull Salzburg': 'Зальцбург',
  'LASK Linz': 'ЛАСК',
  'Slavia Prague': 'Славія Прага',
  'Sparta Prague': 'Спарта Прага',
  'Slovan Bratislava': 'Слован Братислава',
  'Dinamo Zagreb': 'Динамо Загреб',
  'Bodo/Glimt': 'Буде-Глімт',
  'Bodø/Glimt': 'Буде-Глімт',
  'Viking FK': 'Вікінг',
  'FK Qarabag': 'Карабах',
  'Sabah FK': 'Сабах',
  'Young Boys': 'Янг Бойз'
}

const POSITION_ORDER: Record<PlayerLineup['position'], number> = {
  GK: 0,
  DEF: 1,
  MID: 2,
  FWD: 3
}

const POSITION_UK_LABELS: Record<PlayerLineup['position'], string> = {
  GK: 'Воротар',
  DEF: 'Захисник',
  MID: 'Півзахисник',
  FWD: 'Нападник'
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: REQUEST_HEADERS,
    signal: AbortSignal.timeout(12_000)
  })
  if (!response.ok) {
    throw new Error(`ESPN HTTP ${response.status} for ${url}`)
  }
  return (await response.json()) as T
}

function localizeCompetition(league?: EspnLeague): string {
  const slug = league?.slug?.toLowerCase()
  if (slug && COMPETITION_SLUG_MAP[slug]) {
    return COMPETITION_SLUG_MAP[slug]
  }

  const name = league?.name ?? league?.shortName ?? ''
  const lower = name.toLowerCase()
  if (lower.includes('laliga') || lower.includes('la liga')) return 'Ла Ліга'
  if (lower.includes('champions league')) return 'Ліга чемпіонів УЄФА'
  if (lower.includes('europa league')) return 'Ліга Європи УЄФА'
  if (lower.includes('copa del rey')) return 'Кубок Іспанії'
  if (lower.includes('supercopa') || lower.includes('super cup')) return 'Суперкубок Іспанії'
  if (lower.includes('friendly')) return 'Товариський матч'

  return name || 'Футбольний турнір'
}

export function localizeTeamName(team?: EspnTeamRef): string {
  if (team?.id === BARCA_TEAM_ID) return 'ФК Барселона'
  const raw = team?.displayName ?? team?.shortDisplayName ?? team?.name ?? 'Команда'
  return TEAM_NAME_MAP[raw] ?? raw
}

export function extractTeamLogo(team?: EspnTeamRef): string | undefined {
  const direct = team?.logo?.trim()
  if (direct) return direct
  const fromArray = team?.logos?.find((entry) => Boolean(entry.href?.trim()))?.href?.trim()
  return fromArray || undefined
}

function formatVenue(venue?: EspnVenue): string {
  if (!venue?.fullName) return 'Стадіон уточнюється'
  const city = venue.address?.city
  if (city && !venue.fullName.toLowerCase().includes(city.toLowerCase())) {
    return `${venue.fullName}, ${city}`
  }
  return venue.fullName
}

function parseScoreValue(score?: string | number | EspnScoreObject): number {
  if (typeof score === 'number') return Number.isFinite(score) ? score : 0
  if (typeof score === 'string') {
    const parsed = Number.parseInt(score, 10)
    return Number.isNaN(parsed) ? 0 : parsed
  }
  if (score && typeof score === 'object') {
    if (typeof score.value === 'number' && Number.isFinite(score.value)) return score.value
    if (typeof score.displayValue === 'string') {
      const parsed = Number.parseInt(score.displayValue, 10)
      return Number.isNaN(parsed) ? 0 : parsed
    }
  }
  return 0
}

function mapEspnPosition(abbr?: string, name?: string): PlayerLineup['position'] {
  const code = (abbr ?? '').toUpperCase()
  const full = (name ?? '').toLowerCase()

  if (code === 'G' || code === 'GK' || full.includes('goalkeeper')) return 'GK'

  if (
    code.startsWith('D') ||
    code.startsWith('CD') ||
    code.startsWith('CB') ||
    code.startsWith('LB') ||
    code.startsWith('RB') ||
    code.startsWith('WB') ||
    code === 'LWB' ||
    code === 'RWB' ||
    code === 'SW' ||
    full.includes('defender') ||
    full.includes('back')
  ) {
    return 'DEF'
  }

  if (
    code.startsWith('F') ||
    code.startsWith('CF') ||
    code.startsWith('LF') ||
    code.startsWith('RF') ||
    code.startsWith('ST') ||
    code.startsWith('LW') ||
    code.startsWith('RW') ||
    code === 'W' ||
    code === 'SS' ||
    full.includes('forward') ||
    full.includes('striker') ||
    full.includes('winger')
  ) {
    return 'FWD'
  }

  return 'MID'
}

function parseTeamLineup(entry: EspnRosterEntry | undefined, fallbackTeamName: string): TeamLineup {
  const teamName = entry?.team ? localizeTeamName(entry.team) : fallbackTeamName
  const formation = entry?.formation?.trim() || '—'
  const starters = (entry?.roster ?? []).filter((p) => p.starter === true)

  const players: PlayerLineup[] = starters
    .map((player) => {
      const jersey = Number.parseInt(player.jersey ?? '', 10)
      return {
        number: Number.isNaN(jersey) ? 0 : jersey,
        name: player.athlete?.displayName ?? player.athlete?.shortName ?? 'Гравець',
        position: mapEspnPosition(player.position?.abbreviation, player.position?.name)
      }
    })
    .sort((a, b) => {
      const posDiff = POSITION_ORDER[a.position] - POSITION_ORDER[b.position]
      if (posDiff !== 0) return posDiff
      return a.number - b.number
    })

  return {
    teamName,
    formation,
    players
  }
}

function buildRosterMetaLookup(rosters?: EspnRosterEntry[]): RosterMetaLookup {
  const byId = new Map<string, string>()
  const byName = new Map<string, string>()

  for (const entry of rosters ?? []) {
    for (const player of entry.roster ?? []) {
      const abbr = (player.position?.abbreviation ?? '').toUpperCase()
      const posName = (player.position?.name ?? '').toLowerCase()
      const isSub = abbr === 'SUB' || posName === 'substitute'
      const roleLabel = isSub
        ? 'Запасний'
        : POSITION_UK_LABELS[mapEspnPosition(player.position?.abbreviation, player.position?.name)]

      const jersey = player.jersey?.trim()
      const meta = jersey ? `${roleLabel} • #${jersey}` : roleLabel

      if (player.athlete?.id) {
        byId.set(player.athlete.id, meta)
      }
      if (player.athlete?.displayName) {
        byName.set(player.athlete.displayName.toLowerCase(), meta)
      }
    }
  }

  return { byId, byName }
}

function lookupPlayerMeta(
  athlete: EspnAthleteRef | undefined,
  lookup: RosterMetaLookup
): string | undefined {
  if (!athlete) return undefined
  if (athlete.id && lookup.byId.has(athlete.id)) {
    return lookup.byId.get(athlete.id)
  }
  const nameKey = athlete.displayName?.toLowerCase()
  if (nameKey && lookup.byName.has(nameKey)) {
    return lookup.byName.get(nameKey)
  }
  return undefined
}

function parseClockMinute(clock?: EspnClock): number {
  const display = clock?.displayValue ?? ''
  const match = display.match(/\d+/)
  if (match) {
    return Number.parseInt(match[0], 10)
  }
  if (typeof clock?.value === 'number' && clock.value > 0) {
    return Math.max(1, Math.ceil(clock.value / 60))
  }
  return 0
}

function parseTimelineClock(clock?: EspnClock): { display: string; sortMinute: number } {
  const raw = (clock?.displayValue ?? '').trim()
  const stoppageMatch = raw.match(/(\d+)'?\+(\d+)/)
  if (stoppageMatch) {
    const base = Number.parseInt(stoppageMatch[1], 10)
    const extra = Number.parseInt(stoppageMatch[2], 10)
    return {
      display: `${base}+${extra}'`,
      sortMinute: base + extra / 100
    }
  }

  const baseMinute = parseClockMinute(clock)
  return {
    display: baseMinute > 0 ? `${baseMinute}'` : raw || "0'",
    sortMinute: baseMinute
  }
}

function extractGoalEvents(summary: EspnSummaryResponse): MatchEvent[] {
  const events: MatchEvent[] = []
  const keyEvents = summary.keyEvents ?? []
  const scoringKeyEvents = keyEvents.filter((ev) => ev.scoringPlay === true)

  if (scoringKeyEvents.length > 0) {
    for (const ev of scoringKeyEvents) {
      const scorerBase =
        ev.participants?.[0]?.athlete?.displayName ??
        ev.participants?.[0]?.athlete?.shortName ??
        'Гравець'
      const typeText = (ev.type?.text ?? '').toLowerCase()
      const isPenalty = typeText.includes('penalty')
      const isOwnGoal = typeText.includes('own goal')

      let scorer = scorerBase
      if (isPenalty) scorer = `${scorerBase} (пен.)`
      else if (isOwnGoal) scorer = `${scorerBase} (а/г)`

      const assistCandidate =
        ev.participants?.[1]?.athlete?.displayName ?? ev.participants?.[1]?.athlete?.shortName
      const assist =
        !isPenalty && !isOwnGoal && assistCandidate && assistCandidate !== scorerBase
          ? assistCandidate
          : undefined

      events.push({
        minute: parseClockMinute(ev.clock),
        team: ev.team?.id === BARCA_TEAM_ID ? 'barca' : 'opponent',
        type: 'goal',
        player: scorer,
        assist
      })
    }
    return events
  }

  // Fallback to header competition details when keyEvents are absent
  const details = summary.header?.competitions?.[0]?.details ?? []
  for (const detail of details) {
    if (!detail.scoringPlay) continue
    const scorerBase =
      detail.participants?.[0]?.athlete?.displayName ??
      detail.participants?.[0]?.athlete?.shortName ??
      'Гравець'
    let scorer = scorerBase
    if (detail.penaltyKick) scorer = `${scorerBase} (пен.)`
    else if (detail.ownGoal) scorer = `${scorerBase} (а/г)`

    const assistCandidate =
      detail.participants?.[1]?.athlete?.displayName ?? detail.participants?.[1]?.athlete?.shortName
    const assist =
      !detail.penaltyKick && !detail.ownGoal && assistCandidate && assistCandidate !== scorerBase
        ? assistCandidate
        : undefined

    events.push({
      minute: parseClockMinute(detail.clock),
      team: detail.team?.id === BARCA_TEAM_ID ? 'barca' : 'opponent',
      type: 'goal',
      player: scorer,
      assist
    })
  }

  return events
}

function classifyKeyEvent(ev: EspnKeyEvent): { type: TimelineEventType; detail?: string } | null {
  const typeSlug = (ev.type?.type ?? '').toLowerCase()
  const typeText = (ev.type?.text ?? '').toLowerCase()

  if (ev.scoringPlay === true) {
    if (typeSlug.includes('own-goal') || typeText.includes('own goal')) {
      return { type: 'own_goal', detail: 'Автогол' }
    }
    if (typeSlug.includes('penalty') || typeText.includes('penalty')) {
      return { type: 'penalty_goal', detail: 'Пенальті' }
    }
    if (typeSlug.includes('free-kick') || typeText.includes('free-kick')) {
      return { type: 'goal', detail: 'Штрафний удар' }
    }
    return { type: 'goal' }
  }

  if (typeSlug === 'substitution' || typeText === 'substitution') {
    return { type: 'substitution' }
  }

  if (
    typeSlug.includes('second-yellow') ||
    typeSlug.includes('2nd-yellow') ||
    typeText.includes('2nd yellow') ||
    typeText.includes('second yellow')
  ) {
    return { type: 'second_yellow' }
  }

  if (typeSlug === 'red-card' || typeText === 'red card') {
    return { type: 'red_card' }
  }

  if (typeSlug === 'yellow-card' || typeText === 'yellow card') {
    return { type: 'yellow_card' }
  }

  return null
}

function extractTimelineEvents(
  summary: EspnSummaryResponse,
  homeTeamId: string | undefined,
  homeTeamName: string,
  awayTeamName: string
): TimelineEvent[] {
  const lookup = buildRosterMetaLookup(summary.rosters)
  const rawEvents = summary.keyEvents ?? []

  interface IndexedTimelineEvent {
    order: number
    event: TimelineEvent
  }

  const chronological: IndexedTimelineEvent[] = []
  let runningHome = 0
  let runningAway = 0

  rawEvents.forEach((ev, index) => {
    const classified = classifyKeyEvent(ev)
    if (!classified) return

    const clock = parseTimelineClock(ev.clock)
    const isHomeEvent = ev.team?.id !== undefined && ev.team.id === homeTeamId
    const isBarca = ev.team?.id === BARCA_TEAM_ID
    const teamName = ev.team ? localizeTeamName(ev.team) : isHomeEvent ? homeTeamName : awayTeamName
    const id = ev.id ?? `ev-${index}-${clock.sortMinute}`

    if (
      classified.type === 'goal' ||
      classified.type === 'penalty_goal' ||
      classified.type === 'own_goal'
    ) {
      if (isHomeEvent) runningHome += 1
      else runningAway += 1

      const scorerAthlete = ev.participants?.[0]?.athlete
      const assistAthlete = ev.participants?.[1]?.athlete
      const scorerName = scorerAthlete?.displayName ?? scorerAthlete?.shortName ?? 'Гравець'
      const assistName = assistAthlete?.displayName ?? assistAthlete?.shortName
      const assist =
        classified.type === 'goal' && assistName && assistName !== scorerName
          ? assistName
          : undefined

      chronological.push({
        order: index,
        event: {
          id,
          minute: clock.display,
          sortMinute: clock.sortMinute,
          type: classified.type,
          team: isBarca ? 'barca' : 'opponent',
          teamName,
          scoreAfter: `${runningHome} : ${runningAway}`,
          player: scorerName,
          playerMeta: lookupPlayerMeta(scorerAthlete, lookup),
          assist,
          detail: classified.detail
        }
      })
      return
    }

    if (classified.type === 'substitution') {
      const inAthlete = ev.participants?.[0]?.athlete
      const outAthlete = ev.participants?.[1]?.athlete
      chronological.push({
        order: index,
        event: {
          id,
          minute: clock.display,
          sortMinute: clock.sortMinute,
          type: 'substitution',
          team: isBarca ? 'barca' : 'opponent',
          teamName,
          playerIn: inAthlete?.displayName ?? inAthlete?.shortName ?? 'Гравець',
          playerInMeta: lookupPlayerMeta(inAthlete, lookup),
          playerOut: outAthlete?.displayName ?? outAthlete?.shortName ?? 'Гравець',
          playerOutMeta: lookupPlayerMeta(outAthlete, lookup)
        }
      })
      return
    }

    const cardAthlete = ev.participants?.[0]?.athlete
    chronological.push({
      order: index,
      event: {
        id,
        minute: clock.display,
        sortMinute: clock.sortMinute,
        type: classified.type,
        team: isBarca ? 'barca' : 'opponent',
        teamName,
        player: cardAthlete?.displayName ?? cardAthlete?.shortName ?? 'Гравець',
        playerMeta: lookupPlayerMeta(cardAthlete, lookup)
      }
    })
  })

  // Sort latest minute first (Google Timeline style) while preserving event order within the same minute
  return chronological
    .sort((a, b) => b.event.sortMinute - a.event.sortMinute || b.order - a.order)
    .map((item) => item.event)
}

function getStatNumber(team: EspnBoxscoreTeam | undefined, names: string[]): number | null {
  if (!team?.statistics) return null
  for (const name of names) {
    const found = team.statistics.find((s) => s.name?.toLowerCase() === name.toLowerCase())
    if (found?.displayValue !== undefined) {
      const parsed = Number.parseFloat(found.displayValue)
      if (!Number.isNaN(parsed)) return parsed
    }
  }
  return null
}

function extractMatchStats(summary: EspnSummaryResponse): MatchStat[] {
  const teams = summary.boxscore?.teams ?? []
  const barcaTeam = teams.find((t) => t.team?.id === BARCA_TEAM_ID)
  const opponentTeam = teams.find((t) => t.team?.id !== BARCA_TEAM_ID)

  if (!barcaTeam || !opponentTeam) return []

  const stats: MatchStat[] = []

  const barcaPoss = getStatNumber(barcaTeam, ['possessionPct'])
  const oppPoss = getStatNumber(opponentTeam, ['possessionPct'])
  if (barcaPoss !== null && oppPoss !== null) {
    const roundedBarca = Math.round(barcaPoss)
    stats.push({
      label: 'Володіння м’ячем',
      barca: roundedBarca,
      opponent: 100 - roundedBarca,
      unit: '%'
    })
  }

  const barcaShots = getStatNumber(barcaTeam, ['totalShots'])
  const oppShots = getStatNumber(opponentTeam, ['totalShots'])
  if (barcaShots !== null && oppShots !== null) {
    stats.push({
      label: 'Удари по воротах',
      barca: Math.round(barcaShots),
      opponent: Math.round(oppShots)
    })
  }

  const barcaOnTarget = getStatNumber(barcaTeam, ['shotsOnTarget'])
  const oppOnTarget = getStatNumber(opponentTeam, ['shotsOnTarget'])
  if (barcaOnTarget !== null && oppOnTarget !== null) {
    stats.push({
      label: 'Удари у площину',
      barca: Math.round(barcaOnTarget),
      opponent: Math.round(oppOnTarget)
    })
  }

  const barcaXg = getStatNumber(barcaTeam, ['expectedGoals', 'xg'])
  const oppXg = getStatNumber(opponentTeam, ['expectedGoals', 'xg'])
  if (barcaXg !== null && oppXg !== null) {
    stats.push({
      label: 'Очікувані голи (xG)',
      barca: Number(barcaXg.toFixed(2)),
      opponent: Number(oppXg.toFixed(2))
    })
  } else {
    const barcaCorners = getStatNumber(barcaTeam, ['wonCorners'])
    const oppCorners = getStatNumber(opponentTeam, ['wonCorners'])
    if (barcaCorners !== null && oppCorners !== null) {
      stats.push({
        label: 'Кутові',
        barca: Math.round(barcaCorners),
        opponent: Math.round(oppCorners)
      })
    }
  }

  return stats
}

function determineMvp(events: MatchEvent[]): string {
  const scores = new Map<string, number>()

  for (const event of events) {
    if (event.team !== 'barca' || event.type !== 'goal') continue
    if (!event.player.includes('(а/г)')) {
      const cleanName = event.player.replace(' (пен.)', '')
      scores.set(cleanName, (scores.get(cleanName) ?? 0) + 2)
    }
    if (event.assist) {
      scores.set(event.assist, (scores.get(event.assist) ?? 0) + 1)
    }
  }

  let bestPlayer = 'Не визначено'
  let bestScore = 0
  for (const [player, pts] of scores.entries()) {
    if (pts > bestScore) {
      bestScore = pts
      bestPlayer = player
    }
  }

  return bestPlayer
}

function formatScorerCount(name: string, count: number): string {
  if (count === 2) return `${name} (дубль)`
  if (count === 3) return `${name} (хет-трик)`
  if (count === 4) return `${name} (покер)`
  if (count > 4) return `${name} (${count} голів)`
  return name
}

function buildLastMatchRecap(params: {
  competition: string
  opponentName: string
  barcaScore: number
  opponentScore: number
  isBarcaHome: boolean
  events: MatchEvent[]
  stats: MatchStat[]
}): string {
  const { competition, opponentName, barcaScore, opponentScore, isBarcaHome, events, stats } =
    params
  const venuePhrase = isBarcaHome ? 'у домашньому матчі' : 'у виїзному поєдинку'
  const scoreLabel = `${barcaScore}:${opponentScore}`

  let firstSentence: string
  if (barcaScore > opponentScore) {
    const margin = barcaScore - opponentScore
    const tone = margin >= 2 ? 'впевнену перемогу' : 'перемогу'
    firstSentence = `«ФК Барселона» здобула ${tone} над «${opponentName}» ${venuePhrase} турніру «${competition}» із рахунком ${scoreLabel}.`
  } else if (barcaScore === opponentScore) {
    firstSentence = `«ФК Барселона» та «${opponentName}» зіграли внічию ${scoreLabel} ${venuePhrase} турніру «${competition}».`
  } else {
    firstSentence = `«ФК Барселона» поступилася «${opponentName}» ${venuePhrase} турніру «${competition}» із рахунком ${scoreLabel}.`
  }

  const scorerCounts = new Map<string, number>()
  for (const event of events) {
    if (event.team !== 'barca' || event.type !== 'goal') continue
    const cleanName = event.player.replace(' (пен.)', '').replace(' (а/г)', '')
    scorerCounts.set(cleanName, (scorerCounts.get(cleanName) ?? 0) + 1)
  }

  const formattedScorers = Array.from(scorerCounts.entries()).map(([name, count]) =>
    formatScorerCount(name, count)
  )

  const sentences: string[] = [firstSentence]

  if (formattedScorers.length > 0) {
    sentences.push(
      `У складі каталонців результативними ударами відзначилися: ${formattedScorers.join(', ')}.`
    )
  } else if (barcaScore === 0 && opponentScore === 0) {
    sentences.push('Обидві команди діяли обережно в обороні й не змогли відкрити рахунок.')
  }

  const possession = stats.find((s) => s.unit === '%')
  const totalShots = stats.find((s) => s.label === 'Удари по воротах')
  const onTarget = stats.find((s) => s.label === 'Удари у площину')

  if (possession && totalShots) {
    const targetNote = onTarget ? ` (${onTarget.barca} у площину)` : ''
    sentences.push(
      `За підсумками гри каталонці контролювали м’яч ${possession.barca}% часу та завдали ${totalShots.barca} ударів по воротах${targetNote} проти ${totalShots.opponent} у суперника.`
    )
  }

  return sentences.join(' ')
}

function moneylineToImpliedProbability(moneyline: number): number {
  if (moneyline < 0) {
    return -moneyline / (-moneyline + 100)
  }
  return 100 / (moneyline + 100)
}

function computeFormPoints(
  teamId: string | undefined,
  lastFive?: EspnLastFiveTeam[]
): number | null {
  if (!teamId || !lastFive) return null
  const entry = lastFive.find((item) => item.team?.id === teamId)
  if (!entry?.events?.length) return null

  let points = 0
  for (const ev of entry.events) {
    const res = ev.gameResult?.toUpperCase()
    if (res === 'W') points += 3
    else if (res === 'D') points += 1
  }
  return points
}

function buildPrediction(
  summary: EspnSummaryResponse,
  homeTeamName: string,
  awayTeamName: string,
  homeTeamId?: string,
  awayTeamId?: string
): MatchPrediction {
  const oddsSource = summary.odds?.[0] ?? summary.pickcenter?.[0]
  const homeMl = oddsSource?.homeTeamOdds?.moneyLine
  const awayMl = oddsSource?.awayTeamOdds?.moneyLine
  const drawMl = oddsSource?.drawOdds?.moneyLine

  let homeWinChance: number
  let drawChance: number
  let awayWinChance: number
  let usedOdds = false

  if (
    typeof homeMl === 'number' &&
    typeof awayMl === 'number' &&
    typeof drawMl === 'number' &&
    Number.isFinite(homeMl) &&
    Number.isFinite(awayMl) &&
    Number.isFinite(drawMl)
  ) {
    const pHome = moneylineToImpliedProbability(homeMl)
    const pDraw = moneylineToImpliedProbability(drawMl)
    const pAway = moneylineToImpliedProbability(awayMl)
    const total = pHome + pDraw + pAway

    homeWinChance = Math.max(5, Math.round((pHome / total) * 100))
    awayWinChance = Math.max(5, Math.round((pAway / total) * 100))
    drawChance = Math.max(5, 100 - homeWinChance - awayWinChance)
    // Re-adjust the largest side if clamping shifted the total away from 100
    const diff = 100 - (homeWinChance + drawChance + awayWinChance)
    if (diff !== 0) {
      if (homeWinChance >= awayWinChance) homeWinChance += diff
      else awayWinChance += diff
    }
    usedOdds = true
  } else {
    const homeForm = computeFormPoints(homeTeamId, summary.lastFiveGames) ?? 8
    const awayForm = computeFormPoints(awayTeamId, summary.lastFiveGames) ?? 8
    const homeStrength = homeForm + 2.5
    const awayStrength = awayForm
    const gap = Math.abs(homeStrength - awayStrength)

    drawChance = Math.max(16, Math.min(30, Math.round(28 - gap * 0.8)))
    const remaining = 100 - drawChance
    const homeShare = homeStrength / Math.max(1, homeStrength + awayStrength)
    homeWinChance = Math.round(remaining * homeShare)
    awayWinChance = 100 - drawChance - homeWinChance
  }

  let favorite = 'Рівні шанси'
  if (homeWinChance > awayWinChance) favorite = homeTeamName
  else if (awayWinChance > homeWinChance) favorite = awayTeamName

  const barcaIsHome = homeTeamId === BARCA_TEAM_ID
  const barcaChance = barcaIsHome ? homeWinChance : awayWinChance
  const barcaForm = computeFormPoints(BARCA_TEAM_ID, summary.lastFiveGames)
  const opponentId = barcaIsHome ? awayTeamId : homeTeamId
  const opponentName = barcaIsHome ? awayTeamName : homeTeamName
  const oppForm = computeFormPoints(opponentId, summary.lastFiveGames)

  const basisPhrase = usedOdds
    ? 'За оцінкою передматчевих коефіцієнтів'
    : 'З огляду на поточну форму команд та фактор поля'

  let summaryText = `${basisPhrase} фаворитом поєдинку є «${favorite}». Шанси «ФК Барселона» на перемогу оцінюються у ${barcaChance}%, тоді як імовірність нічиєї становить ${drawChance}%.`

  if (barcaForm !== null && oppForm !== null) {
    summaryText += ` У п’яти останніх матчах каталонці набрали ${barcaForm} з 15 можливих очок, а «${opponentName}» — ${oppForm}.`
  }

  return {
    favorite,
    homeWinChance,
    drawChance,
    awayWinChance,
    summary: summaryText
  }
}

function pickLatestCompletedEvent(events: EspnEvent[]): EspnEvent | null {
  const completed = events.filter((e) => e.competitions?.[0]?.status?.type?.completed === true)
  if (completed.length === 0) return null

  completed.sort((a, b) => Date.parse(b.date ?? '') - Date.parse(a.date ?? ''))
  return completed[0]
}

function pickNextUpcomingEvent(events: EspnEvent[]): EspnEvent | null {
  const now = Date.now()
  const nonCompleted = events.filter((e) => e.competitions?.[0]?.status?.type?.completed !== true)
  if (nonCompleted.length === 0) return null

  nonCompleted.sort((a, b) => Date.parse(a.date ?? '') - Date.parse(b.date ?? ''))

  const futureMatch = nonCompleted.find((e) => Date.parse(e.date ?? '') > now)
  return futureMatch ?? nonCompleted[0]
}

function buildLastMatchFromSummary(
  event: EspnEvent,
  summary: EspnSummaryResponse
): { lastMatch: LastMatchData; barcaLineup: TeamLineup | null } {
  const comp = summary.header?.competitions?.[0] ?? event.competitions?.[0]
  const fallbackCompetitors = event.competitions?.[0]?.competitors ?? []
  const competitors = comp?.competitors ?? fallbackCompetitors
  const homeComp = competitors.find((c) => c.homeAway === 'home')
  const awayComp = competitors.find((c) => c.homeAway === 'away')
  const fallbackHome = fallbackCompetitors.find((c) => c.homeAway === 'home')
  const fallbackAway = fallbackCompetitors.find((c) => c.homeAway === 'away')

  const isBarcaHome = homeComp?.team?.id === BARCA_TEAM_ID
  const homeTeam = localizeTeamName(homeComp?.team)
  const awayTeam = localizeTeamName(awayComp?.team)
  const homeLogoUrl = extractTeamLogo(homeComp?.team) ?? extractTeamLogo(fallbackHome?.team)
  const awayLogoUrl = extractTeamLogo(awayComp?.team) ?? extractTeamLogo(fallbackAway?.team)
  const homeScore = parseScoreValue(homeComp?.score)
  const awayScore = parseScoreValue(awayComp?.score)
  const competition = localizeCompetition(summary.header?.league ?? event.league)

  const matchDateIso = comp?.date ?? event.date ?? new Date().toISOString()
  const dateFormatted = new Intl.DateTimeFormat('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
    .format(new Date(matchDateIso))
    .replace(/\s*р\.$/, '')

  const events = extractGoalEvents(summary)
  const timeline = extractTimelineEvents(summary, homeComp?.team?.id, homeTeam, awayTeam)
  const stats = extractMatchStats(summary)
  const mvp = determineMvp(events)

  const barcaScore = isBarcaHome ? homeScore : awayScore
  const opponentScore = isBarcaHome ? awayScore : homeScore
  const opponentName = isBarcaHome ? awayTeam : homeTeam

  const recap = buildLastMatchRecap({
    competition,
    opponentName,
    barcaScore,
    opponentScore,
    isBarcaHome,
    events,
    stats
  })

  const barcaRosterEntry = (summary.rosters ?? []).find((r) => r.team?.id === BARCA_TEAM_ID)
  const parsedBarcaLineup = barcaRosterEntry
    ? parseTeamLineup(barcaRosterEntry, 'ФК Барселона')
    : null
  const barcaLineup =
    parsedBarcaLineup && parsedBarcaLineup.players.length > 0 ? parsedBarcaLineup : null

  return {
    lastMatch: {
      id: event.id ?? comp?.id ?? matchDateIso,
      competition,
      date: dateFormatted,
      dateIso: matchDateIso,
      homeTeam,
      awayTeam,
      homeLogoUrl,
      awayLogoUrl,
      homeScore,
      awayScore,
      isBarcaHome,
      recap,
      mvp,
      events,
      timeline,
      stats
    },
    barcaLineup
  }
}

function buildNextMatchFromSummary(
  event: EspnEvent,
  summary: EspnSummaryResponse,
  barcaFallbackLineup: TeamLineup | null
): NextMatchData {
  const comp = summary.header?.competitions?.[0] ?? event.competitions?.[0]
  const fallbackCompetitors = event.competitions?.[0]?.competitors ?? []
  const competitors = comp?.competitors ?? fallbackCompetitors
  const homeComp = competitors.find((c) => c.homeAway === 'home')
  const awayComp = competitors.find((c) => c.homeAway === 'away')
  const fallbackHome = fallbackCompetitors.find((c) => c.homeAway === 'home')
  const fallbackAway = fallbackCompetitors.find((c) => c.homeAway === 'away')

  const homeTeam = localizeTeamName(homeComp?.team)
  const awayTeam = localizeTeamName(awayComp?.team)
  const homeLogoUrl = extractTeamLogo(homeComp?.team) ?? extractTeamLogo(fallbackHome?.team)
  const awayLogoUrl = extractTeamLogo(awayComp?.team) ?? extractTeamLogo(fallbackAway?.team)
  const isBarcaHome = homeComp?.team?.id === BARCA_TEAM_ID
  const competition = localizeCompetition(summary.header?.league ?? event.league)
  const stadium = formatVenue(summary.gameInfo?.venue ?? event.competitions?.[0]?.venue)
  const kickoffIso = comp?.date ?? event.date ?? new Date().toISOString()

  const homeRosterEntry = (summary.rosters ?? []).find((r) => r.homeAway === 'home')
  const awayRosterEntry = (summary.rosters ?? []).find((r) => r.homeAway === 'away')

  const parsedHome = parseTeamLineup(homeRosterEntry, homeTeam)
  const parsedAway = parseTeamLineup(awayRosterEntry, awayTeam)
  const lineupsConfirmed = parsedHome.players.length >= 11 && parsedAway.players.length >= 11

  let homeLineup: TeamLineup = parsedHome
  let awayLineup: TeamLineup = parsedAway

  if (!lineupsConfirmed) {
    if (isBarcaHome) {
      homeLineup = barcaFallbackLineup
        ? { ...barcaFallbackLineup, teamName: homeTeam }
        : { teamName: homeTeam, formation: '—', players: [] }
      awayLineup = { teamName: awayTeam, formation: '—', players: [] }
    } else {
      homeLineup = { teamName: homeTeam, formation: '—', players: [] }
      awayLineup = barcaFallbackLineup
        ? { ...barcaFallbackLineup, teamName: awayTeam }
        : { teamName: awayTeam, formation: '—', players: [] }
    }
  }

  const prediction = buildPrediction(
    summary,
    homeTeam,
    awayTeam,
    homeComp?.team?.id,
    awayComp?.team?.id
  )

  return {
    id: event.id ?? comp?.id ?? kickoffIso,
    competition,
    stadium,
    kickoffIso,
    homeTeam,
    awayTeam,
    homeLogoUrl,
    awayLogoUrl,
    reminderMinutesBefore: 60,
    lineupsConfirmed,
    prediction,
    homeLineup,
    awayLineup
  }
}

export async function fetchEspnMatchData(): Promise<EspnFetchResult> {
  const [upcomingSchedule, resultsSchedule] = await Promise.all([
    fetchJson<EspnScheduleResponse>(ESPN_UPCOMING_URL),
    fetchJson<EspnScheduleResponse>(ESPN_RESULTS_URL)
  ])

  const nextEvent = pickNextUpcomingEvent(upcomingSchedule.events ?? [])
  const lastEvent = pickLatestCompletedEvent(resultsSchedule.events ?? [])

  const [nextSummary, lastSummary] = await Promise.all([
    nextEvent?.id
      ? fetchJson<EspnSummaryResponse>(
          `${ESPN_BASE_URL}/${nextEvent.league?.slug ?? 'esp.1'}/summary?event=${nextEvent.id}`
        )
      : Promise.resolve<EspnSummaryResponse | null>(null),
    lastEvent?.id
      ? fetchJson<EspnSummaryResponse>(
          `${ESPN_BASE_URL}/${lastEvent.league?.slug ?? 'esp.1'}/summary?event=${lastEvent.id}`
        )
      : Promise.resolve<EspnSummaryResponse | null>(null)
  ])

  let lastMatch: LastMatchData | null = null
  let barcaFallbackLineup: TeamLineup | null = null

  if (lastEvent && lastSummary) {
    const built = buildLastMatchFromSummary(lastEvent, lastSummary)
    lastMatch = built.lastMatch
    barcaFallbackLineup = built.barcaLineup
  }

  const nextMatch =
    nextEvent && nextSummary
      ? buildNextMatchFromSummary(nextEvent, nextSummary, barcaFallbackLineup)
      : null

  return { nextMatch, lastMatch }
}
