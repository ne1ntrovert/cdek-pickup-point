import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { App } from './App'
import type { RegistrySource } from './registry'
import { registry, staticSource } from './test/fixtures'

async function renderReady() {
  const user = userEvent.setup()
  render(<App source={staticSource()} />)
  const input = await screen.findByLabelText('Город, адрес или код пункта')
  const confirm = screen.getByRole('button', { name: 'Подтвердить пункт' })
  return { user, input, confirm }
}

describe('App', () => {
  it('показывает дату проверки данных после загрузки', async () => {
    await renderReady()
    expect(screen.getByText('Данные проверены 28 ноября 2026 г.')).toBeInTheDocument()
  })

  it('подтверждает выбранный пункт и показывает код и адрес из реестра', async () => {
    const { user, input, confirm } = await renderReady()

    await user.type(input, 'народная')
    expect(confirm).toBeDisabled()

    await user.click(screen.getByRole('radio', { name: /Народная улица, 5к2/ }))
    expect(confirm).toBeEnabled()

    await user.click(confirm)
    expect(screen.getByText('Пункт выдачи подтверждён')).toBeInTheDocument()
    expect(screen.getByText('SPB181', { selector: 'dd' })).toBeInTheDocument()
    expect(screen.getByText('Санкт-Петербург, Народная улица, 5к2')).toBeInTheDocument()
  })

  it('сбрасывает выбор при изменении запроса', async () => {
    const { user, input, confirm } = await renderReady()

    await user.type(input, 'москва')
    await user.click(screen.getByRole('radio', { name: /Кировоградская/ }))
    await user.click(confirm)
    expect(screen.getByText('Пункт выдачи подтверждён')).toBeInTheDocument()

    await user.type(input, ' ')
    expect(screen.queryByText('Пункт выдачи подтверждён')).not.toBeInTheDocument()
    expect(screen.getAllByRole('radio').every((radio) => !(radio as HTMLInputElement).checked)).toBe(true)
    expect(confirm).toBeDisabled()
  })

  it('не показывает недоступный пункт', async () => {
    const { user, input } = await renderReady()
    await user.type(input, 'Москва')
    expect(screen.getAllByRole('radio')).toHaveLength(2)
    expect(screen.queryByText(/Каширское/)).not.toBeInTheDocument()
  })

  it('показывает регион, если он отличается от города', async () => {
    const { user, input } = await renderReady()
    await user.type(input, 'Каменка')
    expect(screen.getByText(/Каменка, Тверская область/)).toBeInTheDocument()
  })

  it('показывает только первые 50 пунктов и просит уточнить запрос', async () => {
    const user = userEvent.setup()
    const points = Array.from({ length: 60 }, (_, index) => ({
      code: `MSK${index + 1}`,
      city: 'Москва',
      address: `ул. Тестовая, ${index + 1}`,
      available: true,
    }))
    render(<App source={staticSource({ ...registry, points })} />)
    const input = await screen.findByLabelText('Город, адрес или код пункта')

    await user.type(input, 'Москва')
    expect(screen.getAllByRole('radio')).toHaveLength(50)
    expect(screen.getByText(/Найдено 60 пунктов\. Показаны первые 50/)).toBeInTheDocument()
  })

  it('сообщает о пустой выдаче и блокирует подтверждение', async () => {
    const { user, input, confirm } = await renderReady()
    await user.type(input, 'Тверская улица, 7')
    expect(screen.getByText('Пункты выдачи не найдены')).toBeInTheDocument()
    expect(screen.queryAllByRole('radio')).toHaveLength(0)
    expect(confirm).toBeDisabled()
  })

  it('показывает ошибку загрузки и загружает реестр повторно', async () => {
    const user = userEvent.setup()
    const load = vi
      .fn<RegistrySource['load']>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(registry)

    render(<App source={{ load }} />)

    expect(await screen.findByText('Не удалось загрузить список пунктов выдачи')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Повторить загрузку' }))

    expect(await screen.findByLabelText('Город, адрес или код пункта')).toBeInTheDocument()
    expect(screen.queryByText('Не удалось загрузить список пунктов выдачи')).not.toBeInTheDocument()
    expect(load).toHaveBeenCalledTimes(2)
  })
})
