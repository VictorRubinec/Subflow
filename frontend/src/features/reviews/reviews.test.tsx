import { beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { INITIAL_DELIVERIES } from '@/features/deliveries/data/mock-deliveries'
import { INITIAL_SUBSCRIBERS } from '@/features/subscribers/data/mock-subscribers'
import { useCrmDataStore } from '@/stores/crm-data-store'
import { INITIAL_REVIEWS, buildReviewsCsv } from './data/mock-reviews'
import { Reviews } from './index'

describe('Reviews page', () => {
  beforeEach(() => {
    useCrmDataStore.setState({
      subscribers: structuredClone(INITIAL_SUBSCRIBERS),
      deliveries: structuredClone(INITIAL_DELIVERIES),
      reviews: structuredClone(INITIAL_REVIEWS),
    })
  })

  it('renders reviews list, combines reply/photos/rating/search filters and changes page size', async () => {
    const screen = await render(<Reviews />)

    await expect.element(screen.getByText('Rafael C.')).toBeVisible()
    await expect.element(screen.getByText('PED-2042')).toBeVisible()

    const pageSizeTrigger = screen.getByLabelText('Itens por página')
    await expect.element(pageSizeTrigger).toHaveTextContent('10')
    await expect
      .element(screen.getByText('Mostrando 1–10 de 12 avaliação(ões)'))
      .toBeVisible()

    await userEvent.click(pageSizeTrigger)
    await userEvent.click(screen.getByRole('option', { name: '20' }))
    await expect
      .element(screen.getByText('Mostrando 1–12 de 12 avaliação(ões)'))
      .toBeVisible()

    // Filter by Com fotos + Sem resposta
    await userEvent.click(screen.getByRole('button', { name: /^Com fotos/ }))
    await userEvent.click(screen.getByRole('button', { name: /^Sem resposta \(/ }))
    await expect.element(screen.getByText('Bruno V.')).toBeVisible()
    await expect.element(screen.getByText('Rafael C.')).not.toBeInTheDocument()

    // Clear and filter by Críticas (1-3 estrelas) via Select
    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    await userEvent.click(screen.getByLabelText('Filtrar por nota'))
    await userEvent.click(
      screen.getByRole('option', { name: 'Críticas (1–3 estrelas)' })
    )
    await expect.element(screen.getByText('Patrícia G.')).toBeVisible()
    await expect.element(screen.getByText('Rafael C.')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    await userEvent.fill(screen.getByLabelText('Buscar avaliações'), 'Curitiba')
    await expect.element(screen.getByText('Rafael C.')).toBeVisible()
  })

  it('opens un-replied review via Responder button, sends single reply, opens lightbox and switches tabs', async () => {
    const screen = await render(<Reviews />)

    // Filter to un-replied reviews and click Responder on Bruno V. (PED-2029)
    await userEvent.click(
      screen.getByRole('button', { name: /^Sem resposta \(/ })
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Responder' }).first()
    )

    const dialog = screen.getByRole('dialog')
    await expect.element(dialog).toBeVisible()
    await expect
      .element(dialog.getByText(/Boleto compensou rápido/))
      .toBeVisible()
    await expect
      .element(
        dialog.getByText('Esta avaliação ainda não foi respondida pelo clube.')
      )
      .toBeVisible()

    // Photo lightbox
    await userEvent.click(
      dialog.getByRole('button', {
        name: 'Ampliar foto: Caixa recebida lacrada',
      })
    )
    await expect
      .element(dialog.getByRole('button', { name: 'Fechar foto' }))
      .toBeVisible()
    await userEvent.click(dialog.getByRole('button', { name: 'Fechar foto' }))

    // Send club reply -> read-only without Edit button
    await userEvent.fill(
      dialog.getByLabelText('Resposta do clube'),
      'Obrigado pelo retorno, Bruno!'
    )
    await userEvent.click(
      dialog.getByRole('button', { name: 'Enviar resposta' })
    )
    await expect
      .element(dialog.getByText('Obrigado pelo retorno, Bruno!'))
      .toBeVisible()
    await expect
      .element(dialog.getByRole('button', { name: 'Editar resposta' }))
      .not.toBeInTheDocument()

    // Switch tab inside the same modal to Rastreio
    await userEvent.click(
      dialog.getByRole('button', { name: 'Rastreio', exact: true })
    )
    await expect
      .element(dialog.getByText('Movimentação na transportadora'))
      .toBeVisible()
  })

  it('builds CSV with formula-injection protection', () => {
    const csv = buildReviewsCsv([
      {
        ...INITIAL_REVIEWS[0],
        comment: '=HYPERLINK("http://x")',
      },
    ])

    expect(csv).toContain('Pedido;Ciclo;Assinante;Cidade/UF')
    expect(csv).toContain("'=HYPERLINK")
  })
})
