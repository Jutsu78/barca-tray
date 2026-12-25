export type TabId = 'next-match' | 'injuries' | 'last-match' | 'tournaments' | 'settings'

export type DataSourceStatus = 'live' | 'cached' | 'error'

export type ReminderLeadMinutes = 15 | 30 | 60 | 120

export interface AppSettings {
  notifyBeforeMatch: boolean
  reminderMinutesBefore: ReminderLeadMinutes
  notifyAfterMatch: boolean
  launchAtStartup: boolean
}

export interface SettingsPayload {
  settings: AppSettings
  isPackaged: boolean
}

export interface PlayerLineup {
  number: number
  name: string
  position: 'GK' | 'DEF' | 'MID' | 'FWD'
}

export interface TeamLineup {
  teamName: string
  formation: string
  players: PlayerLineup[]
}

export interface MatchPrediction {
  favorite: string
  homeWinChance: number
  drawChance: number
  awayWinChance: number
  summary: string
}

export interface NextMatchData {
  id: string
  competition: string
  stadium: string
  kickoffIso: string
  homeTeam: string
  awayTeam: string
  homeLogoUrl?: string
  awayLogoUrl?: string
  reminderMinutesBefore: number
  lineupsConfirmed: boolean
  prediction: MatchPrediction
  homeLineup: TeamLineup
  awayLineup: TeamLineup
}

export interface InjuredPlayer {
  id: string
  name: string
  position: string
  injury: string
  expectedReturn: string
  status: 'out' | 'doubtful'
}

export interface MatchEvent {
  minute: number
  team: 'barca' | 'opponent'
  type: 'goal' | 'yellow' | 'red'
  player: string
  assist?: string
}

export type TimelineEventType =
  | 'goal'
  | 'penalty_goal'
  | 'own_goal'
  | 'substitution'
  | 'yellow_card'
  | 'red_card'
  | 'second_yellow'

export interface TimelineEvent {
  id: string
  minute: string
  sortMinute: number
  type: TimelineEventType
  team: 'barca' | 'opponent'
  teamName: string
  scoreAfter?: string
  player?: string
  playerMeta?: string
  assist?: string
  playerIn?: string
  playerInMeta?: string
  playerOut?: string
  playerOutMeta?: string
  detail?: string
}

export interface MatchStat {
  label: string
  barca: number
  opponent: number
  unit?: '%'
}

export interface LastMatchData {
  id: string
  competition: string
  date: string
  dateIso?: string
  homeTeam: string
  awayTeam: string
  homeLogoUrl?: string
  awayLogoUrl?: string
  homeScore: number
  awayScore: number
  isBarcaHome: boolean
  recap: string
  mvp: string
  events: MatchEvent[]
  timeline: TimelineEvent[]
  stats: MatchStat[]
}

export interface DashboardData {
  nextMatch: NextMatchData | null
  injuries: InjuredPlayer[]
  lastMatch: LastMatchData | null
  updatedAt: string | null
  sources: {
    espn: DataSourceStatus
    transfermarkt: DataSourceStatus
  }
  errors: string[]
}

export type TournamentId = 'laliga' | 'ucl' | 'copa-del-rey' | 'supercopa'

export type StandingZone =
  'ucl' | 'ucl-playoff' | 'uel' | 'uecl' | 'relegation' | 'eliminated' | 'none'

export interface StandingRow {
  rank: number
  teamId: string
  teamName: string
  logoUrl?: string
  isBarca: boolean
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  goalDiff: number
  points: number
  zone: StandingZone
  form?: ('W' | 'D' | 'L')[]
}

export interface BracketTeam {
  teamId?: string
  name: string
  logoUrl?: string
  isBarca: boolean
  score?: string
  isWinner?: boolean
}

export interface BracketTie {
  id: string
  status: 'scheduled' | 'live' | 'completed'
  dateLabel: string
  legSummary?: string
  home: BracketTeam
  away: BracketTeam
  isBarcaTie: boolean
}

export interface BracketRound {
  id: string
  name: string
  order: number
  ties: BracketTie[]
}

export interface TournamentData {
  id: TournamentId
  name: string
  seasonLabel: string
  hasTable: boolean
  hasBracket: boolean
  standings: StandingRow[]
  rounds: BracketRound[]
  status: DataSourceStatus
}

export interface TournamentsPayload {
  tournaments: TournamentData[]
  updatedAt: string | null
  errors: string[]
}

export type UpdateStatus =
  | 'idle'
  | 'checking'
  | 'available'
  | 'not-available'
  | 'downloading'
  | 'downloaded'
  | 'error'
  | 'dev-mode'

export interface UpdateState {
  currentVersion: string
  status: UpdateStatus
  availableVersion?: string
  downloadProgress?: number
  errorMessage?: string
}
