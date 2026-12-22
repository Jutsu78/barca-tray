import { load } from 'cheerio'
import type { InjuredPlayer } from '../../shared/football'

const TRANSFERMARKT_INJURIES_URL =
  'https://www.transfermarkt.com/fc-barcelona/sperrenundverletzungen/verein/131'

const REQUEST_HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
}

const POSITION_TRANSLATIONS: Record<string, string> = {
  goalkeeper: 'Воротар',
  'centre-back': 'Центральний захисник',
  'center-back': 'Центральний захисник',
  'right-back': 'Правий захисник',
  'left-back': 'Лівий захисник',
  'defensive midfield': 'Опорний півзахисник',
  'central midfield': 'Центральний півзахисник',
  'attacking midfield': 'Атакувальний півзахисник',
  'right midfield': 'Правий півзахисник',
  'left midfield': 'Лівий півзахисник',
  'right winger': 'Правий вінгер',
  'left winger': 'Лівий вінгер',
  winger: 'Вінгер',
  'second striker': 'Відтягнутий нападник',
  'centre-forward': 'Центральний нападник',
  'center-forward': 'Центральний нападник'
}

const INJURY_TRANSLATIONS: Record<string, string> = {
  'cruciate ligament tear': 'Розрив хрестоподібної зв’язки',
  'cruciate ligament injury': 'Травма хрестоподібної зв’язки',
  'anterior cruciate ligament tear': 'Розрив передньої хрестоподібної зв’язки',
  'meniscus injury': 'Травма меніска',
  'meniscus tear': 'Розрив меніска',
  'knee injury': 'Травма коліна',
  'knee problems': 'Проблеми з коліном',
  'calf injury': 'Травма литкового м’яза',
  'calf problems': 'Проблеми з литковим м’язом',
  'calf muscle tear': 'Розрив литкового м’яза',
  'muscle injury': 'М’язова травма',
  'muscle tear': 'Розрив м’яза',
  'muscle fiber tear': 'Надрив м’язових волокон',
  'muscular problems': 'М’язові проблеми',
  'muscle fatigue': 'М’язова втома',
  'hamstring injury': 'Травма підколінного сухожилля',
  'hamstring muscle injury': 'Травма задньої поверхні стегна',
  'thigh problems': 'Проблеми зі стегном',
  'thigh injury': 'Травма стегна',
  'ankle injury': 'Травма гомілкостопа',
  'ankle sprain': 'Розтягнення гомілкостопа',
  'foot injury': 'Травма стопи',
  'groin injury': 'Травма паху',
  'groin problems': 'Проблеми з пахом',
  'adductor injury': 'Травма привідного м’яза',
  'adductor problems': 'Проблеми з привідним м’язом',
  'back injury': 'Травма спини',
  'back problems': 'Проблеми зі спиною',
  'shoulder injury': 'Травма плеча',
  'achilles tendon problems': 'Проблеми з ахілловим сухожиллям',
  'achilles tendon irritation': 'Подразнення ахіллового сухожилля',
  'achilles tendon rupture': 'Розрив ахіллового сухожилля',
  'patellar tendon rupture': 'Розрив сухожилля надколінка',
  'hip injury': 'Травма стегна',
  concussion: 'Струс мозку',
  knock: 'Забій',
  illness: 'Хвороба',
  flu: 'Застуда',
  fitness: 'Набір фізичної форми',
  'unknown injury': 'Травма не уточнюється',
  rest: 'Відпочинок'
}

function translatePosition(raw: string): string {
  const key = raw.trim().toLowerCase()
  return POSITION_TRANSLATIONS[key] ?? (raw.trim() || 'Гравець')
}

function translateInjury(raw: string): string {
  const cleaned = raw.trim()
  if (!cleaned) return 'Травма не уточнюється'
  const exact = INJURY_TRANSLATIONS[cleaned.toLowerCase()]
  return exact ?? cleaned
}

function parseTransfermarktDate(raw: string): Date | null {
  const cleaned = raw.trim()
  if (!cleaned || cleaned === '?' || cleaned === '-' || cleaned.toLowerCase() === 'unknown') {
    return null
  }

  // DD/MM/YYYY or DD.MM.YYYY (standard Transfermarkt format)
  const dmyMatch = cleaned.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/)
  if (dmyMatch) {
    const day = Number.parseInt(dmyMatch[1], 10)
    const month = Number.parseInt(dmyMatch[2], 10) - 1
    const year = Number.parseInt(dmyMatch[3], 10)
    const date = new Date(Date.UTC(year, month, day))
    if (!Number.isNaN(date.getTime())) return date
  }

  // Fallback for "Jan 4, 2027" style dates
  const parsed = Date.parse(cleaned)
  if (!Number.isNaN(parsed)) {
    return new Date(parsed)
  }

  return null
}

function formatExpectedReturn(raw: string, parsedDate: Date | null): string {
  if (parsedDate) {
    return new Intl.DateTimeFormat('uk-UA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    })
      .format(parsedDate)
      .replace(/\s*р\.$/, '')
  }

  const cleaned = raw.trim()
  if (!cleaned || cleaned === '?' || cleaned === '-' || cleaned.toLowerCase() === 'unknown') {
    return 'Невідомо'
  }
  return cleaned
}

function determineInjuryStatus(rawInjury: string, parsedDate: Date | null): 'out' | 'doubtful' {
  const lower = rawInjury.toLowerCase()
  if (
    lower.includes('knock') ||
    lower.includes('illness') ||
    lower.includes('flu') ||
    lower.includes('fatigue') ||
    lower.includes('fitness') ||
    lower.includes('doubt') ||
    lower.includes('rest')
  ) {
    return 'doubtful'
  }

  if (parsedDate) {
    const diffDays = (parsedDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    if (diffDays <= 7) {
      return 'doubtful'
    }
  }

  return 'out'
}

function extractPlayerId(href: string | undefined, name: string, fallbackIndex: number): string {
  const match = href?.match(/spieler\/(\d+)/)
  if (match) return `tm-${match[1]}`
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || `tm-player-${fallbackIndex}`
}

export async function fetchTransfermarktInjuries(): Promise<InjuredPlayer[]> {
  try {
    const response = await fetch(TRANSFERMARKT_INJURIES_URL, {
      headers: REQUEST_HEADERS,
      signal: AbortSignal.timeout(12_000)
    })

    if (!response.ok) {
      throw new Error(`Transfermarkt HTTP ${response.status}`)
    }

    const html = await response.text()
    const $ = load(html)

    const pageTitle = $('title').text().toLowerCase()
    if (!pageTitle.includes('barcelona')) {
      throw new Error('Unexpected Transfermarkt page markup (possible block or redirect)')
    }

    const injuriesTable = $('table.items').first()
    if (injuriesTable.length === 0) {
      // Valid FC Barcelona page without a table means there are no reported absences
      return []
    }

    const injuries: InjuredPlayer[] = []
    let currentSection: 'injuries' | 'suspensions' | 'unknown' = 'unknown'

    injuriesTable
      .children('tbody')
      .children('tr')
      .each((index, row) => {
        const cells = $(row).children('td')

        if (cells.length === 1) {
          const headerText = cells.first().text().trim().toLowerCase()
          if (headerText.includes('injur')) currentSection = 'injuries'
          else if (headerText.includes('suspen')) currentSection = 'suspensions'
          return
        }

        if (currentSection === 'suspensions' || cells.length < 5) {
          return
        }

        const nameLink = $(row).find('.inline-table .hauptlink a').first()
        const name = nameLink.text().trim()
        if (!name) return

        const href = nameLink.attr('href')
        const rawPosition = $(row).find('.inline-table tr').eq(1).text().replace(/\s+/g, ' ').trim()
        const rawInjury = cells.eq(2).text().replace(/\s+/g, ' ').trim()
        const rawReturn = cells.eq(4).text().replace(/\s+/g, ' ').trim()
        const parsedReturnDate = parseTransfermarktDate(rawReturn)

        injuries.push({
          id: extractPlayerId(href, name, index),
          name,
          position: translatePosition(rawPosition),
          injury: translateInjury(rawInjury),
          expectedReturn: formatExpectedReturn(rawReturn, parsedReturnDate),
          status: determineInjuryStatus(rawInjury, parsedReturnDate)
        })
      })

    return injuries
  } catch (error) {
    console.error('[transfermarktService] Failed to fetch injuries:', error)
    throw error instanceof Error ? error : new Error('Unknown Transfermarkt scraping failure')
  }
}
