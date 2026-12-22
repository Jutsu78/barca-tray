import type { InjuredPlayer, LastMatchData, NextMatchData } from '../types/football'

// Keep demo kickoff ~26 hours ahead so the next match always appears upcoming
const demoKickoffIso = new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString()

export const mockNextMatch: NextMatchData = {
  competition: 'Ла Ліга • 18-й тур',
  stadium: 'Spotify Camp Nou, Барселона',
  kickoffIso: demoKickoffIso,
  homeTeam: 'ФК Барселона',
  awayTeam: 'Атлетіко Мадрид',
  reminderMinutesBefore: 60,
  lineupsConfirmed: false,
  prediction: {
    favorite: 'ФК Барселона',
    homeWinChance: 54,
    drawChance: 24,
    awayWinChance: 22,
    summary:
      '«Барселона» підходить до домашнього поєдинку з високою результативністю та впевненим контролем м’яча у центрі поля. «Атлетіко» традиційно небезпечний у швидких переходах та на стандартах, однак фактор домашніх трибун і поточна форма флангів каталонців роблять господарів фаворитами зустрічі.'
  },
  homeLineup: {
    teamName: 'ФК Барселона',
    formation: '4-2-3-1',
    players: [
      { number: 25, name: 'Войцех Щенсни', position: 'GK' },
      { number: 23, name: 'Жюль Кунде', position: 'DEF' },
      { number: 2, name: 'Пау Кубарсі', position: 'DEF' },
      { number: 5, name: 'Іньїго Мартінес', position: 'DEF' },
      { number: 3, name: 'Алехандро Бальде', position: 'DEF' },
      { number: 21, name: 'Френкі де Йонг', position: 'MID' },
      { number: 8, name: 'Педрі', position: 'MID' },
      { number: 19, name: 'Ламін Ямаль', position: 'FWD' },
      { number: 20, name: 'Дані Ольмо', position: 'MID' },
      { number: 11, name: 'Рафінья', position: 'FWD' },
      { number: 9, name: 'Роберт Левандовський', position: 'FWD' }
    ]
  },
  awayLineup: {
    teamName: 'Атлетіко Мадрид',
    formation: '4-4-2',
    players: [
      { number: 13, name: 'Ян Облак', position: 'GK' },
      { number: 14, name: 'Маркос Льоренте', position: 'DEF' },
      { number: 2, name: 'Хосе Марія Хіменес', position: 'DEF' },
      { number: 24, name: 'Робен Ле Норман', position: 'DEF' },
      { number: 21, name: 'Хаві Галан', position: 'DEF' },
      { number: 22, name: 'Джуліано Сімеоне', position: 'MID' },
      { number: 5, name: 'Родріго Де Пауль', position: 'MID' },
      { number: 8, name: 'Пабло Барріос', position: 'MID' },
      { number: 4, name: 'Конор Галлахер', position: 'MID' },
      { number: 7, name: 'Антуан Грізманн', position: 'FWD' },
      { number: 19, name: 'Хуліан Альварес', position: 'FWD' }
    ]
  }
}

export const mockInjuries: InjuredPlayer[] = [
  {
    id: 'gavi',
    name: 'Гаві',
    position: 'Центральний півзахисник',
    injury: 'М’язове перевантаження правого стегна',
    expectedReturn: '3–5 днів',
    status: 'doubtful'
  },
  {
    id: 'christensen',
    name: 'Андреас Крістенсен',
    position: 'Центральний захисник',
    injury: 'Пошкодження ахіллового сухожилля',
    expectedReturn: 'Середина січня',
    status: 'out'
  },
  {
    id: 'bernal',
    name: 'Марк Берналь',
    position: 'Опорний півзахисник',
    injury: 'Відновлення після травми передньої хрестоподібної зв’язки',
    expectedReturn: 'Кінець сезону',
    status: 'out'
  }
]

export const mockLastMatch: LastMatchData = {
  competition: 'Ліга чемпіонів УЄФА • Етап ліги',
  date: '16 грудня 2026',
  homeTeam: 'ФК Барселона',
  awayTeam: 'Боруссія Дортмунд',
  homeScore: 3,
  awayScore: 1,
  isBarcaHome: true,
  recap:
    'Каталонці з перших хвилин нав’язали високий пресинг і швидко відкрили рахунок після комбінації Ямаля та Рафіньї. Наприкінці першого тайму гості змогли зрівняти результат, але по перерві «Барселона» повністю заволоділа ініціативою: влучний удар Левандовського та сольний прохід Ямаля закріпили впевнену домашню перемогу.',
  mvp: 'Рафінья',
  events: [
    {
      minute: 18,
      team: 'barca',
      type: 'goal',
      player: 'Рафінья',
      assist: 'Ламін Ямаль'
    },
    {
      minute: 41,
      team: 'opponent',
      type: 'goal',
      player: 'Серу Гірассі',
      assist: 'Юліан Брандт'
    },
    {
      minute: 63,
      team: 'barca',
      type: 'goal',
      player: 'Роберт Левандовський',
      assist: 'Педрі'
    },
    {
      minute: 79,
      team: 'barca',
      type: 'goal',
      player: 'Ламін Ямаль',
      assist: 'Рафінья'
    }
  ],
  stats: [
    { label: 'Володіння м’ячем', barca: 64, opponent: 36, unit: '%' },
    { label: 'Удари по воротах', barca: 18, opponent: 9 },
    { label: 'Удари у площину', barca: 8, opponent: 3 },
    { label: 'Очікувані голи (xG)', barca: 2.74, opponent: 1.12 }
  ]
}
