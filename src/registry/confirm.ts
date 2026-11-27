import type { PickupPoint, Registry } from './types'

export type ConfirmationResult =
  | { ok: true; point: PickupPoint }
  | { ok: false; reason: 'unknown' | 'unavailable' }

export function normalizeCode(code: string): string {
  return code.replace(/\s+/g, '').toUpperCase()
}

export function confirmPickupPoint(registry: Registry, code: string): ConfirmationResult {
  const wanted = normalizeCode(code)
  if (wanted === '') return { ok: false, reason: 'unknown' }

  const point = registry.points.find((item) => normalizeCode(item.code) === wanted)
  if (!point) return { ok: false, reason: 'unknown' }
  if (!point.available) return { ok: false, reason: 'unavailable' }

  return { ok: true, point }
}
