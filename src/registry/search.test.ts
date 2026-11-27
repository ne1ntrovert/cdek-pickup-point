import { describe, expect, it } from 'vitest'
import { registry } from '../test/fixtures'
import { searchPickupPoints } from './search'

const codes = (query: string) => searchPickupPoints(registry.points, query).map((point) => point.code)

describe('searchPickupPoints', () => {
  it('находит пункты по городу', () => {
    expect(codes('Санкт-Петербург')).toEqual(['SPB181', 'SPB96'])
  })

  it('находит пункты по части адреса', () => {
    expect(codes('савушкина')).toEqual(['SPB96'])
    expect(codes('бульвар')).toEqual(['MSK2580'])
  })

  it('находит пункт по коду', () => {
    expect(codes('MSK2603')).toEqual(['MSK2603'])
  })

  it('игнорирует регистр и лишние пробелы', () => {
    expect(codes('   msk2603  ')).toEqual(['MSK2603'])
    expect(codes('  НАРОДНАЯ    улица ')).toEqual(['SPB181'])
  })

  it('сопоставляет несколько слов из разных полей', () => {
    expect(codes('москва кировоградская')).toEqual(['MSK2603'])
    expect(codes('москва народная')).toEqual([])
  })

  it('не возвращает пункты, недоступные для выдачи', () => {
    expect(codes('Каширское')).toEqual([])
    expect(codes('SPB101')).toEqual([])
    expect(codes('Москва')).not.toContain('MSK30')
  })

  it('возвращает пустой список для пустого запроса', () => {
    expect(codes('')).toEqual([])
    expect(codes('    ')).toEqual([])
  })

  it('возвращает пустой список, если по адресу нет пункта', () => {
    expect(codes('Тверская улица, 7')).toEqual([])
  })
})
