import { parseRegistry } from './parseRegistry'
import type { RegistrySource } from './types'

export class RegistryLoadError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'RegistryLoadError'
  }
}

export function createJsonRegistrySource(url: string, fetchImpl: typeof fetch = fetch): RegistrySource {
  return {
    async load(signal) {
      let response: Response
      try {
        response = await fetchImpl(url, { signal, cache: 'no-cache' })
      } catch (error) {
        if (signal?.aborted) throw error
        throw new RegistryLoadError('Сеть недоступна', { cause: error })
      }

      if (!response.ok) {
        throw new RegistryLoadError(`Сервер ответил ${response.status}`)
      }

      let body: unknown
      try {
        body = await response.json()
      } catch (error) {
        throw new RegistryLoadError('Файл реестра повреждён', { cause: error })
      }

      return parseRegistry(body)
    },
  }
}
