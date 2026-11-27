import type { PickupPoint } from './types'

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[.,;:«»"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function haystack(point: PickupPoint): string {
  return normalize(`${point.city} ${point.address} ${point.code}`)
}

/**
 * Ищет по городу, адресу и коду. Каждое слово запроса должно встретиться
 * хотя бы в одном из полей. Недоступные для выдачи пункты не возвращаются.
 */
export function searchPickupPoints(points: readonly PickupPoint[], query: string): PickupPoint[] {
  const tokens = normalize(query).split(' ').filter(Boolean)
  if (tokens.length === 0) return []

  return points.filter((point) => {
    if (!point.available) return false
    const text = haystack(point)
    return tokens.every((token) => text.includes(token))
  })
}
