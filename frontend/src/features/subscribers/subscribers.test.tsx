import { beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { INITIAL_DELIVERIES } from '@/features/deliveries/data/mock-deliveries'
import { INITIAL_REVIEWS } from '@/features/reviews/data/mock-reviews'
import { useCrmDataStore } from '@/stores/crm-data-store'
import {
  INITIAL_SUBSCRIBERS,
  buildSubscribersCsv,
} from './data/mock-subscribers'
import { Subscribers } from './index'

describe('Subscribers page', () => {
  beforeEach(() => {
    useCrmDataStore.setState({
      subscribers: structuredClone(INITIAL_SUBSCRIBERS),
      deliveries: structuredClone(INITIAL_DELIVERIES),
      reviews: structuredClone(INITIAL_REVIEWS),
    })
  })

  it('renders subscribers list without ASS-/PII Mascarado and filters by search and status', async () => {
    const screen = await render(<Subscribers />)

    await expect.element(screen.getByText('Marina S.')).toBeVisible()
    await expect.element(screen.getByText('Rafael C.')).toBeVisible()
    await expect.element(screen.getByText('PII Mascarado')).not.toBeInTheDocument()
    await expect.element(screen.getByText('ASS-1042')).not.toBeInTheDocument()

    const pageSizeTrigger = screen.getByLabelText('Itens por página')
    await expect.element(pageSizeTrigger).toHaveTextContent('10')
    await expect
      .element(screen.getByText('Mostrando 1–10 de 14 assinante(s)'))
      .toBeVisible()
    await userEvent.click(pageSizeTrigger)
    await userEvent.click(screen.getByRole('option', { name: '20' }))
    await expect
      .element(screen.getByText('Mostrando 1–14 de 14 assinante(s)'))
      .toBeVisible()

    const searchInput = screen.getByLabelText('Buscar assinantes')
    await userEvent.fill(searchInput, 'Curitiba')

    await expect.element(screen.getByText('Rafael C.')).toBeVisible()
    await expect.element(screen.getByText('Marina S.')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    await expect.element(screen.getByText('Marina S.')).toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: /^Pausados/ }))
    await expect.element(screen.getByText('Eduardo L.')).toBeVisible()
    await expect.element(screen.getByText('Marina S.')).not.toBeInTheDocument()
  })

  it('transforms subscriber modal into order modal on click and navigates back', async () => {
    const screen = await render(<Subscribers />)

    await userEvent.click(screen.getByRole('button', { name: 'Detalhes' }).first())

    const dialog = screen.getByRole('dialog')
    await expect.element(dialog).toBeVisible()
    await expect.element(dialog.getByText('Plano & Valores')).toBeVisible()

    // Switch to Pedidos tab and click PED-2041 -> modal transforms into Order view
    await userEvent.click(dialog.getByRole('button', { name: /^Pedidos/ }))
    await userEvent.click(dialog.getByRole('button', { name: /PED-2041/ }))

    await expect.element(dialog.getByText('Estágios do pedido')).toBeVisible()
    await userEvent.click(
      dialog.getByRole('button', { name: 'Rastreio', exact: true })
    )
    await expect
      .element(dialog.getByText('Objeto saiu para entrega ao destinatário'))
      .toBeVisible()

    // Go back to Marina S. subscriber view
    await userEvent.click(dialog.getByRole('button', { name: 'Voltar' }))
    await expect.element(dialog.getByText('Marina S.')).toBeVisible()

    // Pause -> Reactivate -> Cancel subscription
    await userEvent.click(
      dialog.getByRole('button', { name: 'Resumo & Ações' })
    )
    await userEvent.click(dialog.getByRole('button', { name: 'Pausar ciclo' }))
    await expect
      .element(dialog.getByRole('button', { name: 'Reativar assinatura' }))
      .toBeVisible()

    await userEvent.click(
      dialog.getByRole('button', { name: 'Reativar assinatura' })
    )
    await expect
      .element(dialog.getByRole('button', { name: 'Pausar ciclo' }))
      .toBeVisible()

    await userEvent.click(
      dialog.getByRole('button', { name: 'Cancelar assinatura' })
    )
    await userEvent.fill(
      dialog.getByLabelText('Motivo do cancelamento'),
      'Teste de cancelamento'
    )
    await userEvent.click(
      dialog.getByRole('button', { name: 'Confirmar cancelamento' })
    )
    await expect
      .element(dialog.getByText('Teste de cancelamento'))
      .toBeVisible()
  })

  it('builds masked CSV with formula-injection protection', () => {
    const csv = buildSubscribersCsv([
      {
        ...INITIAL_SUBSCRIBERS[0],
        maskedName: '=CMD()',
      },
    ])

    expect(csv).toContain('Assinante;Cidade/UF;Nivel')
    expect(csv).toContain("'=CMD()")
    expect(csv).not.toContain('CPF')
    expect(csv).not.toContain('Codigo')
  })
})
