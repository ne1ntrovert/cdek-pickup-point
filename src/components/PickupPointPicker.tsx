import { useId, useMemo, useState, type FormEvent } from 'react'
import {
  confirmPickupPoint,
  searchPickupPoints,
  type ConfirmationResult,
  type Registry,
} from '../registry'
import { formatPlace, pluralizePoints } from '../format'
import { PointList } from './PointList'

interface PickupPointPickerProps {
  registry: Registry
}

const failureText: Record<'unknown' | 'unavailable', string> = {
  unknown: 'Такого пункта нет в реестре. Выберите пункт из списка.',
  unavailable: 'Этот пункт сейчас не выдаёт заказы. Выберите другой.',
}

/** Больше пунктов за раз не показываем: в крупных городах их сотни. */
const VISIBLE_LIMIT = 50

export function PickupPointPicker({ registry }: PickupPointPickerProps) {
  const inputId = useId()
  const [query, setQuery] = useState('')
  const [selectedCode, setSelectedCode] = useState<string | null>(null)
  const [result, setResult] = useState<ConfirmationResult | null>(null)

  const matches = useMemo(() => searchPickupPoints(registry.points, query), [registry, query])
  const visible = useMemo(() => matches.slice(0, VISIBLE_LIMIT), [matches])
  const hasQuery = query.trim() !== ''
  const canConfirm = selectedCode !== null && visible.some((point) => point.code === selectedCode)

  function handleQueryChange(value: string) {
    setQuery(value)
    setSelectedCode(null)
    setResult(null)
  }

  function handleSelect(code: string) {
    setSelectedCode(code)
    setResult(null)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canConfirm || selectedCode === null) return
    setResult(confirmPickupPoint(registry, selectedCode))
  }

  return (
    <form className="picker" onSubmit={handleSubmit} noValidate>
      <label className="field__label" htmlFor={inputId}>
        Город, адрес или код пункта
      </label>
      <input
        id={inputId}
        className="field__input"
        type="search"
        value={query}
        onChange={(event) => handleQueryChange(event.target.value)}
        placeholder="Например, Москва или SPB181"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="search"
      />

      <div className="picker__results" aria-live="polite">
        {!hasQuery && <p className="hint">Начните вводить, чтобы увидеть пункты выдачи.</p>}
        {hasQuery && matches.length === 0 && <p className="empty">Пункты выдачи не найдены</p>}
        {matches.length > 0 && (
          <p className="hint">
            Найдено {pluralizePoints(matches.length)}
            {matches.length > visible.length &&
              `. Показаны первые ${visible.length}, уточните адрес или введите код.`}
          </p>
        )}
      </div>

      {matches.length > 0 && (
        <PointList points={visible} selectedCode={selectedCode} onSelect={handleSelect} />
      )}

      <div className="picker__actions">
        <button type="submit" className="button" disabled={!canConfirm}>
          Подтвердить пункт
        </button>
      </div>

      {result?.ok === true && (
        <section className="notice notice--success" aria-live="polite">
          <p className="notice__title">Пункт выдачи подтверждён</p>
          <dl className="summary">
            <dt>Код</dt>
            <dd className="point__code">{result.point.code}</dd>
            <dt>Адрес</dt>
            <dd>
              {formatPlace(result.point)}, {result.point.address}
            </dd>
          </dl>
        </section>
      )}

      {result?.ok === false && (
        <p className="notice notice--error" role="alert">
          {failureText[result.reason]}
        </p>
      )}
    </form>
  )
}
