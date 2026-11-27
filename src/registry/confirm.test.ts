import { describe, expect, it } from 'vitest'
import { registry } from '../test/fixtures'
import { confirmPickupPoint } from './confirm'

describe('confirmPickupPoint', () => {
  it('подтверждает доступный пункт и возвращает данные из реестра', () => {
    const result = confirmPickupPoint(registry, 'SPB181')
    expect(result).toEqual({
      ok: true,
      point: { code: 'SPB181', city: 'Санкт-Петербург', address: 'Народная улица, 5к2', available: true },
    })
  })

  it('сравнивает код без учёта регистра и пробелов', () => {
    const result = confirmPickupPoint(registry, ' spb 181 ')
    expect(result.ok).toBe(true)
  })

  it('отклоняет неизвестный код', () => {
    expect(confirmPickupPoint(registry, 'MSK0000')).toEqual({ ok: false, reason: 'unknown' })
  })

  it('отклоняет пустой код', () => {
    expect(confirmPickupPoint(registry, '  ')).toEqual({ ok: false, reason: 'unknown' })
  })

  it('отклоняет адрес вместо кода', () => {
    expect(confirmPickupPoint(registry, 'Народная улица, 5к2')).toEqual({ ok: false, reason: 'unknown' })
  })

  it('отклоняет пункт, недоступный для выдачи', () => {
    expect(confirmPickupPoint(registry, 'MSK30')).toEqual({ ok: false, reason: 'unavailable' })
  })
})
