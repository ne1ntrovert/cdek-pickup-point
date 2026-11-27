import { describe, expect, it, vi } from 'vitest'
import { createJsonRegistrySource, RegistryLoadError } from './jsonSource'

const body = { checkedAt: '2026-11-28', points: [{ code: 'MSK2580', city: 'Москва', address: 'Украинский бульвар, 8с1', available: true }] }

describe('createJsonRegistrySource', () => {
  it('загружает и разбирает реестр', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify(body)))
    const registry = await createJsonRegistrySource('/data.json', fetchImpl).load()
    expect(fetchImpl).toHaveBeenCalledWith('/data.json', expect.anything())
    expect(registry.points).toHaveLength(1)
  })

  it('сообщает об ошибке HTTP', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response('', { status: 404 }))
    await expect(createJsonRegistrySource('/data.json', fetchImpl).load()).rejects.toBeInstanceOf(RegistryLoadError)
  })

  it('сообщает о недоступной сети', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(createJsonRegistrySource('/data.json', fetchImpl).load()).rejects.toBeInstanceOf(RegistryLoadError)
  })

  it('сообщает о повреждённом файле', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response('{not json'))
    await expect(createJsonRegistrySource('/data.json', fetchImpl).load()).rejects.toBeInstanceOf(RegistryLoadError)
  })
})
