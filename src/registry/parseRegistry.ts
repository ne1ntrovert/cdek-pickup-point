import type { PickupPoint, Registry } from './types'

export class RegistryFormatError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RegistryFormatError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readString(record: Record<string, unknown>, key: string, index: number): string {
  const value = record[key]
  if (typeof value !== 'string' || value.trim() === '') {
    throw new RegistryFormatError(`Пункт #${index + 1}: поле «${key}» должно быть непустой строкой`)
  }
  return value.trim()
}

function optionalString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null
}

function parsePoint(raw: unknown, index: number): PickupPoint {
  if (!isRecord(raw)) {
    throw new RegistryFormatError(`Пункт #${index + 1}: ожидается объект`)
  }
  if (typeof raw.available !== 'boolean') {
    throw new RegistryFormatError(`Пункт #${index + 1}: поле «available» должно быть true или false`)
  }
  const region = optionalString(raw.region)
  return {
    code: readString(raw, 'code', index),
    city: readString(raw, 'city', index),
    ...(region ? { region } : {}),
    address: readString(raw, 'address', index),
    available: raw.available,
  }
}

/**
 * Принимает либо объект `{ points, checkedAt?, source? }`, либо голый массив пунктов.
 */
export function parseRegistry(raw: unknown): Registry {
  const container = Array.isArray(raw) ? { points: raw } : raw
  if (!isRecord(container) || !Array.isArray(container.points)) {
    throw new RegistryFormatError('Реестр должен содержать массив «points»')
  }

  const points = container.points.map(parsePoint)
  const seen = new Set<string>()
  for (const point of points) {
    const key = point.code.toUpperCase()
    if (seen.has(key)) {
      throw new RegistryFormatError(`Код ${point.code} встречается в реестре дважды`)
    }
    seen.add(key)
  }

  return {
    points,
    checkedAt: optionalString(container.checkedAt),
    source: optionalString(container.source),
  }
}
