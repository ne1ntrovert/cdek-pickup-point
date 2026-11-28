import { formatPlace } from '../format'
import type { PickupPoint } from '../registry'

interface PointListProps {
  points: PickupPoint[]
  selectedCode: string | null
  onSelect: (code: string) => void
}

export function PointList({ points, selectedCode, onSelect }: PointListProps) {
  return (
    <fieldset className="points">
      <legend className="visually-hidden">Пункты выдачи</legend>
      {points.map((point) => {
        const checked = point.code === selectedCode
        return (
          <label key={point.code} className={checked ? 'point point--selected' : 'point'}>
            <input
              type="radio"
              name="pickup-point"
              value={point.code}
              checked={checked}
              onChange={() => onSelect(point.code)}
            />
            <span className="point__body">
              <span className="point__address">{point.address}</span>
              <span className="point__meta">
                {formatPlace(point)} · <span className="point__code">{point.code}</span>
              </span>
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}
