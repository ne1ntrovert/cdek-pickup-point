import { LoadError } from './components/LoadError'
import { PickupPointPicker } from './components/PickupPointPicker'
import { formatCheckedAt } from './format'
import { useRegistry } from './hooks/useRegistry'
import type { RegistrySource } from './registry'

interface AppProps {
  source: RegistrySource
}

export function App({ source }: AppProps) {
  const { state, retry } = useRegistry(source)

  return (
    <main className="page">
      <header className="page__header">
        <span className="page__badge" aria-hidden="true">
          Доставка
        </span>
        <h1>Пункт выдачи СДЭК</h1>
        <p className="page__lead">Найдите пункт по городу, адресу или коду и подтвердите выбор.</p>
      </header>

      {state.status === 'loading' && (
        <p className="hint" role="status">
          Загружаем пункты выдачи…
        </p>
      )}

      {state.status === 'error' && <LoadError onRetry={retry} />}

      {state.status === 'ready' && (
        <>
          <PickupPointPicker registry={state.registry} />
          <footer className="page__footer">
            {state.registry.checkedAt && (
              <span>Данные проверены {formatCheckedAt(state.registry.checkedAt)}</span>
            )}
            {state.registry.source && (
              <a href={state.registry.source} target="_blank" rel="noreferrer">
                Каталог СДЭК
              </a>
            )}
          </footer>
        </>
      )}
    </main>
  )
}
