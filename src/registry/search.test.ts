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

  it('понимает сокращения в адресах', () => {
    expect(codes('улица Ленина')).toEqual(['KMN1'])
    expect(codes('ул. Ленина')).toEqual(['KMN1'])
  })

  it('ищет номер дома с начала, а не по любой цифре', () => {
    expect(codes('Ленина 17')).toEqual(['KMN1'])
    expect(codes('Ленина 7')).toEqual([])
    expect(codes('Ленина 2')).toEqual(['KMN1'])
  })

  it('находит пункты по региону', () => {
    expect(codes('Тверская область')).toEqual(['KMN1'])
  })

  it('ставит точное совпадение кода и города выше остальных', () => {
    const points = [
      { code: 'MSK302', city: 'Москва', address: 'Варшавское ш., 26', available: true },
      { code: 'BEL1', city: 'Белокаменка', address: 'ул. Мира, 2', available: true },
      { code: 'MSK30', city: 'Москва', address: 'ш. Каширское, 26к3', available: true },
      { code: 'KMN2', city: 'Каменка', address: 'ул. Мира, 5', available: true },
    ]
    const found = (query: string) => searchPickupPoints(points, query).map((point) => point.code)
    expect(found('msk30')).toEqual(['MSK30', 'MSK302'])
    expect(found('каменка')).toEqual(['KMN2', 'BEL1'])
  })

  it('возвращает пустой список для пустого запроса', () => {
    expect(codes('')).toEqual([])
    expect(codes('    ')).toEqual([])
  })

  it('возвращает пустой список, если по адресу нет пункта', () => {
    expect(codes('Тверская улица, 7')).toEqual([])
  })
})
