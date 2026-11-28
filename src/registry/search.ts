import type { PickupPoint } from './types'

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[.,;:«»"()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** СДЭК пишет адреса с сокращениями, а ищут обычно полными словами. */
const abbreviations: Record<string, string> = {
  ул: 'улица',
  'пр-т': 'проспект',
  'пр-кт': 'проспект',
  пр: 'проспект проезд',
  'пр-д': 'проезд',
  ш: 'шоссе',
  пер: 'переулок',
  'б-р': 'бульвар',
  пл: 'площадь',
  наб: 'набережная',
  мкр: 'микрорайон',
  'мкр-н': 'микрорайон',
}

const haystacks = new WeakMap<PickupPoint, string[]>()

function haystack(point: PickupPoint): string[] {
  let words = haystacks.get(point)
  if (!words) {
    words = normalize(`${point.city} ${point.region ?? ''} ${point.address} ${point.code}`).split(' ')
    words.push(...words.flatMap((word) => abbreviations[word]?.split(' ') ?? []))
    haystacks.set(point, words)
  }
  return words
}

/**
 * Слово запроса, которое начинается с цифры, считается номером дома:
 * «7» подходит к «7» и «7к1», но не к «17». Остальные слова ищутся как подстрока.
 */
function matchesToken(words: readonly string[], token: string): boolean {
  return /^\d/.test(token)
    ? words.some((word) => word.startsWith(token))
    : words.some((word) => word.includes(token))
}

/** Сначала точное совпадение кода, затем пункты в городе с таким названием, затем остальные. */
function rank(point: PickupPoint, tokens: readonly string[]): number {
  if (tokens.includes(point.code.toLowerCase())) return 0
  const city = normalize(point.city)
  return tokens.some((token) => city.startsWith(token)) ? 1 : 2
}

/**
 * Ищет по городу, региону, адресу и коду. Каждое слово запроса должно встретиться
 * хотя бы в одном из полей. Недоступные для выдачи пункты не возвращаются.
 */
export function searchPickupPoints(points: readonly PickupPoint[], query: string): PickupPoint[] {
  const tokens = normalize(query).split(' ').filter(Boolean)
  if (tokens.length === 0) return []

  return points
    .filter((point) => {
      if (!point.available) return false
      const words = haystack(point)
      return tokens.every((token) => matchesToken(words, token))
    })
    .map((point) => ({ point, rank: rank(point, tokens) }))
    .sort((a, b) => a.rank - b.rank)
    .map((item) => item.point)
}
