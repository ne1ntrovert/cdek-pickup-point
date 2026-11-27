import { RegistryLoadError } from './jsonSource'
import type { RegistrySource } from './types'

/**
 * Обёртка для ручной проверки экрана ошибки: первая завершённая загрузка
 * падает, повторная идёт в настоящий источник. Отменённые запросы не считаются.
 */
export function failFirstAttempt(source: RegistrySource, delayMs = 400): RegistrySource {
  let failed = false
  return {
    load(signal) {
      if (failed) return source.load(signal)

      return new Promise((_, reject) => {
        setTimeout(() => {
          if (signal?.aborted) {
            reject(signal.reason)
            return
          }
          failed = true
          reject(new RegistryLoadError('Сбой загрузки для проверки'))
        }, delayMs)
      })
    },
  }
}
