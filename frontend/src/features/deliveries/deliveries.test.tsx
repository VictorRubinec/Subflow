import { beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { INITIAL_INVENTORY } from '@/features/inventory/data/mock-inventory'
import { INITIAL_REVIEWS } from '@/features/reviews/data/mock-reviews'
import { INITIAL_SUBSCRIBERS } from '@/features/subscribers/data/mock-subscribers'
import { useCrmDataStore } from '@/stores/crm-data-store'
import { INITIAL_DELIVERIES, buildDeliveriesCsv } from './data/mock-deliveries'
import { buildShippingLabel10x15Html } from './lib/print-shipping-label'
import { Deliveries } from './index'

describe('Deliveries page', () => {
  beforeEach(() => {
    useCrmDataStore.setState({
      subscribers: structuredClone(INITIAL_SUBSCRIBERS),
      deliveries: structuredClone(INITIAL_DELIVERIES),
      reviews: structuredClone(INITIAL_REVIEWS),
      inventory: structuredClone(INITIAL_INVENTORY),
    })
  })

  it('renders deliveries list, filters by search/stage and shows review status', async () => {
    const screen = await render(<Deliveries />)

    await expect.element(screen.getByText('PED-2041')).toBeVisible()
    await expect.element(screen.getByText('PED-2042')).toBeVisible()

    const pageSizeTrigger = screen.getByLabelText('Itens por página')
    await expect.element(pageSizeTrigger).toHaveTextContent('10')
    await expect
      .element(screen.getByText('Mostrando 1–10 de 14 entrega(s)'))
      .toBeVisible()

    await userEvent.click(pageSizeTrigger)
    await userEvent.click(screen.getByRole('option', { name: '20' }))
    await expect
      .element(screen.getByText('Mostrando 1–14 de 14 entrega(s)'))
      .toBeVisible()

    await expect.element(screen.getByText('Avaliado · 5,0').first()).toBeVisible()
    await expect.element(screen.getByText('Sem avaliação')).toBeVisible()

    const searchInput = screen.getByLabelText('Buscar entregas')
    await userEvent.fill(searchInput, 'Curitiba')
    await expect.element(screen.getByText('PED-2042')).toBeVisible()
    await expect.element(screen.getByText('PED-2041')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    await userEvent.click(screen.getByRole('button', { name: /^Atenção/ }))
    await expect.element(screen.getByText('PED-2046')).toBeVisible()
    await expect.element(screen.getByText('PED-2041')).not.toBeInTheDocument()
  })

  it('opens connected order modal with stages, tracking, review photos lightbox and subscriber link', async () => {
    const screen = await render(<Deliveries />)

    // Open PED-2041 -> check stages, Rastreio tab, and incident report
    await userEvent.click(screen.getByRole('button', { name: 'Detalhes' }).first())

    const dialog = screen.getByRole('dialog')
    await expect.element(dialog).toBeVisible()
    await expect.element(dialog.getByText('Estágios do pedido')).toBeVisible()

    await userEvent.click(
      dialog.getByRole('button', { name: 'Rastreio', exact: true })
    )
    await expect
      .element(dialog.getByText('Movimentação na transportadora'))
      .toBeVisible()
    await expect
      .element(dialog.getByText('Objeto saiu para entrega ao destinatário'))
      .toBeVisible()

    await userEvent.click(
      dialog.getByRole('button', { name: 'Resumo & Estágios' })
    )
    await userEvent.click(
      dialog.getByRole('button', { name: 'Reportar ocorrência' })
    )
    await userEvent.fill(
      dialog.getByLabelText('Descrição da ocorrência'),
      'Caixa avariada na triagem'
    )
    await userEvent.click(
      dialog.getByRole('button', { name: 'Registrar ocorrência' })
    )
    await expect
      .element(dialog.getByText('Caixa avariada na triagem'))
      .toBeVisible()
    await userEvent.click(dialog.getByRole('button', { name: 'Fechar' }))

    // Open delivered PED-2042 -> Avaliação tab -> photo lightbox -> navigate to Rafael C.
    await userEvent.click(screen.getByRole('button', { name: 'Detalhes' }).nth(1))
    await expect.element(dialog).toBeVisible()

    await userEvent.click(dialog.getByRole('button', { name: 'Avaliação' }))
    await expect
      .element(dialog.getByText(/Microlote do Sul de Minas excelente/))
      .toBeVisible()

    await userEvent.click(
      dialog.getByRole('button', {
        name: 'Ampliar foto: Embalagem e grãos do microlote',
      })
    )
    await expect
      .element(dialog.getByRole('button', { name: 'Fechar foto' }))
      .toBeVisible()
    await userEvent.click(dialog.getByRole('button', { name: 'Fechar foto' }))

    await userEvent.click(dialog.getByRole('button', { name: 'Rafael C.' }))
    await expect.element(dialog.getByText('Resumo & Ações')).toBeVisible()
  })

  it('generates shipping label for an order in confeccao', async () => {
    const screen = await render(<Deliveries />)

    await expect
      .element(screen.getByRole('button', { name: /^Gerar etiquetas \(/ }))
      .toBeVisible()

    // Filter to Em preparo and generate label for PED-2049
    await userEvent.click(
      screen.getByRole('button', { name: /^Em preparo \(/ })
    )
    await expect.element(screen.getByText('PED-2049')).toBeVisible()
    await userEvent.click(
      screen.getByRole('button', { name: 'Gerar etiqueta' }).first()
    )

    const updated = useCrmDataStore
      .getState()
      .deliveries.find((d) => d.orderCode === 'PED-2049')
    expect(updated?.stage).toBe('etiqueta')
    expect(updated?.trackingCode).toBe('ME-BR88452049')

    await expect
      .element(screen.getByRole('button', { name: 'Imprimir 10×15' }).first())
      .toBeVisible()
  })

  it('builds 10x15 thermal shipping label HTML with XSS escaping', () => {
    const html = buildShippingLabel10x15Html({
      ...INITIAL_DELIVERIES[0],
      subscriberName: '<script>alert(1)</script>',
    })

    expect(html).toContain('@page { size: 100mm 150mm; margin: 0; }')
    expect(html).toContain('ME-BR88412091')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).not.toContain('<script>alert(1)</script>')
  })

  it('builds CSV with formula-injection protection', () => {
    const csv = buildDeliveriesCsv([
      {
        ...INITIAL_DELIVERIES[0],
        subscriberName: '=SUM(A1)',
      },
    ])

    expect(csv).toContain('Pedido;Ciclo;Assinante;Cidade/UF')
    expect(csv).toContain("'=SUM(A1)")
  })
})
