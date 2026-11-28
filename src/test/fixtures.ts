import type { Registry, RegistrySource } from '../registry'

export const registry: Registry = {
  checkedAt: '2026-11-28',
  source: 'https://www.cdek.ru/ru/offices/',
  points: [
    { code: 'MSK2580', city: 'Москва', address: 'Украинский бульвар, 8с1', available: true },
    { code: 'MSK30', city: 'Москва', address: 'Каширское шоссе, 26к3', available: false },
    { code: 'MSK2603', city: 'Москва', address: 'Кировоградская улица, 9к1', available: true },
    { code: 'SPB181', city: 'Санкт-Петербург', address: 'Народная улица, 5к2', available: true },
    { code: 'SPB101', city: 'Санкт-Петербург', address: 'проспект Просвещения, 20/25', available: false },
    { code: 'KMN1', city: 'Каменка', region: 'Тверская область', address: 'ул. Ленина, 17, корп. 2', available: true },
    { code: 'SPB96', city: 'Санкт-Петербург', address: 'улица Савушкина, 143к1', available: true },
  ],
}

export function staticSource(data: Registry = registry): RegistrySource {
  return { load: () => Promise.resolve(data) }
}
