export interface PickupPoint {
  code: string
  city: string
  /** Регион. Не указан, если совпадает с городом. */
  region?: string
  address: string
  available: boolean
}

export interface Registry {
  points: PickupPoint[]
  checkedAt: string | null
  source: string | null
}

export interface RegistrySource {
  load(signal?: AbortSignal): Promise<Registry>
}
