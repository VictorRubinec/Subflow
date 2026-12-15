import { beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { INITIAL_DELIVERIES } from '@/features/deliveries/data/mock-deliveries'
import {
  INITIAL_INVENTORY,
  INITIAL_INVENTORY_CATEGORIES,
  INITIAL_INVENTORY_SUPPLIERS,
  INITIAL_STOCK_MOVEMENTS,
} from '@/features/inventory/data/mock-inventory'
import { INITIAL_REVIEWS } from '@/features/reviews/data/mock-reviews'
import { INITIAL_SUBSCRIBERS } from '@/features/subscribers/data/mock-subscribers'
import { useCrmDataStore } from '@/stores/crm-data-store'
import { INITIAL_COMPLAINTS, buildComplaintsCsv } from './data/mock-complaints'
import { Complaints } from './index'

describe('Complaints page', () => {
  beforeEach(() => {
    useCrmDataStore.setState({
      subscribers: structuredClone(INITIAL_SUBSCRIBERS),
      deliveries: structuredClone(INITIAL_DELIVERIES),
      reviews: structuredClone(INITIAL_REVIEWS),
      inventory: structuredClone(INITIAL_INVENTORY),
      inventoryCategories: structuredClone(INITIAL_INVENTORY_CATEGORIES),
      inventorySuppliers: structuredClone(INITIAL_INVENTORY_SUPPLIERS),
      stockMovements: structuredClone(INITIAL_STOCK_MOVEMENTS),
      complaints: structuredClone(INITIAL_COMPLAINTS),
    })
  })

  it('shows customer-written complaints without manual creation and runs full workflow with replacement order', async () => {
    const screen = await render(<Complaints />)

    await expect.element(screen.getByText('REC-1018')).toBeVisible()
    await expect
      .element(screen.getByRole('button', { name: 'Nova reclamação' }))
      .not.toBeInTheDocument()

    // Filter by Em aberto
    await userEvent.click(screen.getByRole('button', { name: /^Em aberto \(/ }))
    await expect.element(screen.getByText('REC-1018')).toBeVisible()
    await expect.element(screen.getByText('REC-1014')).not.toBeInTheDocument()

    // Click Atender on REC-1018
    await userEvent.click(
      screen.getByRole('button', { name: 'Atender' }).first()
    )
    const dialog = screen.getByRole('dialog')
    await expect.element(dialog).toBeVisible()
    await expect
      .element(dialog.getByText(/Meu pedido do ciclo de dezembro/).first())
      .toBeVisible()

    // Step 1: Iniciar análise
    await userEvent.click(
      dialog.getByRole('button', { name: 'Iniciar análise' })
    )

    // Step 2: Solicitar retorno do cliente -> Aguardando cliente
    await userEvent.click(dialog.getByLabelText('Ação de tratativa'))
    await userEvent.click(
      screen.getByRole('option', {
        name: 'Solicitar retorno do cliente (Aguardando cliente)',
      })
    )
    await userEvent.fill(
      dialog.getByLabelText(/Mensagem ao cliente/),
      'Você confirma seu endereço de entrega?'
    )
    await userEvent.click(
      dialog.getByRole('button', { name: 'Enviar e aguardar cliente' })
    )
    await expect
      .element(dialog.getByText('Você confirma seu endereço de entrega?'))
      .toBeVisible()

    // Step 3: Reenviar pedido (reposição) -> Resolvido + novo pedido em Entregas
    await userEvent.click(dialog.getByLabelText('Ação de tratativa'))
    await userEvent.click(
      screen.getByRole('option', {
        name: 'Reenviar pedido (gera reposição em Entregas)',
      })
    )
    await userEvent.fill(
      dialog.getByLabelText(/Mensagem ao cliente/),
      'Enviaremos uma nova caixa sem custo.'
    )
    await userEvent.click(
      dialog.getByRole('button', { name: 'Aplicar tratativa' })
    )

    await expect
      .element(dialog.getByText('Abrir pedido de reposição PED-REP-2046'))
      .toBeVisible()

    const replacement = useCrmDataStore
      .getState()
      .deliveries.find((d) => d.orderCode === 'PED-REP-2046')
    expect(replacement).toBeDefined()
    expect(replacement?.cycle).toBe('Reposição')
  })

  it('opens customer attached photo lightbox on complaint REC-1014', async () => {
    const screen = await render(<Complaints />)

    await userEvent.click(screen.getByRole('button', { name: /^Resolvidas \(/ }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Detalhes' }).first()
    )

    const dialog = screen.getByRole('dialog')
    await userEvent.click(
      dialog.getByRole('button', {
        name: 'Ampliar foto: Foto da embalagem recebida',
      })
    )
    await expect
      .element(dialog.getByRole('button', { name: 'Fechar foto' }))
      .toBeVisible()
    await userEvent.click(dialog.getByRole('button', { name: 'Fechar foto' }))
  })

  it('builds CSV with formula-injection protection', () => {
    const csv = buildComplaintsCsv([
      {
        ...INITIAL_COMPLAINTS[0],
        description: '=CMD("calc")',
      },
    ])

    expect(csv).toContain('Protocolo;Data;Assinante;Cidade/UF')
    expect(csv).toContain("'=CMD")
  })
})
