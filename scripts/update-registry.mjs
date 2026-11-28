// Обновляет public/data/pickup-points.json по открытой выгрузке СДЭК.
// Запуск: npm run update-registry
// Можно передать путь к уже скачанному файлу: npm run update-registry -- pvz.json
import { readFile, writeFile } from 'node:fs/promises'

const SOURCE = 'https://integration.cdek.ru/pvzlist/v1/json?countryiso=RU&type=PVZ'
const TARGET = new URL('../public/data/pickup-points.json', import.meta.url)

async function loadRaw(file) {
  if (file) return JSON.parse(await readFile(file, 'utf8'))
  const response = await fetch(SOURCE)
  if (!response.ok) throw new Error(`СДЭК ответил ${response.status}`)
  return response.json()
}

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()

const raw = await loadRaw(process.argv[2])
if (!Array.isArray(raw?.pvz) || raw.pvz.length === 0) {
  throw new Error('В ответе нет списка пунктов')
}

const collator = new Intl.Collator('ru', { numeric: true })
const points = raw.pvz
  .filter((item) => item.type === 'PVZ' && item.countryCodeIso === 'RU')
  .map((item) => {
    const city = clean(item.city)
    const region = clean(item.regionName)
    return {
      code: clean(item.code),
      city,
      ...(region && region !== city ? { region } : {}),
      address: clean(item.address),
      available: item.status === 'ACTIVE' && item.isHandout === true,
    }
  })
  .filter((point) => point.code && point.city && point.address)
  .sort(
    (a, b) =>
      collator.compare(a.city, b.city) ||
      collator.compare(a.region ?? '', b.region ?? '') ||
      collator.compare(a.address, b.address) ||
      collator.compare(a.code, b.code),
  )

const lines = points.map((point) => `    ${JSON.stringify(point)}`).join(',\n')
const json = `{
  "source": "https://www.cdek.ru/ru/offices/",
  "checkedAt": "${new Date().toISOString().slice(0, 10)}",
  "points": [
${lines}
  ]
}
`
await writeFile(TARGET, json)
console.log(`Записано пунктов: ${points.length}`)
