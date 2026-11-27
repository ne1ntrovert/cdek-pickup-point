import { describe, expect, it } from 'vitest'
import { parseRegistry, RegistryFormatError } from './parseRegistry'

const point = { code: 'SPB181', city: 'Санкт-Петербург', address: 'Народная улица, 5к2', available: true }

describe('parseRegistry', () => {
  it('читает объект с метаданными', () => {
    const registry = parseRegistry({ checkedAt: '2026-11-28', source: 'https://www.cdek.ru/ru/offices/', points: [point] })
    expect(registry.checkedAt).toBe('2026-11-28')
    expect(registry.points).toEqual([point])
  })

  it('читает голый массив пунктов', () => {
    const registry = parseRegistry([point])
    expect(registry.points).toEqual([point])
    expect(registry.checkedAt).toBeNull()
  })

  it('отклоняет пункт без признака доступности', () => {
    expect(() => parseRegistry([{ ...point, available: 'yes' }])).toThrow(RegistryFormatError)
  })

  it('отклоняет пункт с пустым кодом', () => {
    expect(() => parseRegistry([{ ...point, code: ' ' }])).toThrow(RegistryFormatError)
  })

  it('отклоняет повторяющиеся коды', () => {
    expect(() => parseRegistry([point, { ...point, code: 'spb181' }])).toThrow(RegistryFormatError)
  })

  it('отклоняет данные без списка пунктов', () => {
    expect(() => parseRegistry({ items: [] })).toThrow(RegistryFormatError)
    expect(() => parseRegistry(null)).toThrow(RegistryFormatError)
  })
})
