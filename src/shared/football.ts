export type TabId = 'next-match' | 'injuries' | 'last-match' | 'settings'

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
