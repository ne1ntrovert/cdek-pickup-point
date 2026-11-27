import { useCallback, useEffect, useState } from 'react'
import type { Registry, RegistrySource } from '../registry'

export type RegistryState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; registry: Registry }

export function useRegistry(source: RegistrySource) {
  const [state, setState] = useState<RegistryState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    source
      .load(controller.signal)
      .then((registry) => {
        if (!controller.signal.aborted) setState({ status: 'ready', registry })
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' })
      })

    return () => controller.abort()
  }, [source, attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((value) => value + 1)
  }, [])

  return { state, retry }
}
