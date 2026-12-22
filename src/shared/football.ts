export type TabId = 'next-match' | 'injuries' | 'last-match'

export type DataSourceStatus = 'live' | 'cached' | 'error'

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

export interface MatchStat {
  label: string
  barca: number
  opponent: number
  unit?: '%'
}

export interface LastMatchData {
  competition: string
  date: string
  homeTeam: string
  awayTeam: string
  homeScore: number
  awayScore: number
  isBarcaHome: boolean
  recap: string
  mvp: string
  events: MatchEvent[]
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
