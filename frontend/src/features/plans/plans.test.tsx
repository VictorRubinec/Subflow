import { beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { INITIAL_COMPLAINTS } from '@/features/complaints/data/mock-complaints'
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
import { INITIAL_PLANS, calculateOrderBreakdown } from './data/mock-plans'
import { Plans } from './index'

describe('Plans page', () => {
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
      plans: structuredClone(INITIAL_PLANS),
    })
  })

  it('renders plans with 1-order breakdown KPI and edits an existing plan', async () => {
    const screen = await render(<Plans />)

    await expect.element(screen.getByText('Clube Café Especial')).toBeVisible()
    await expect
      .element(screen.getByText('Edição Reserva', { exact: true }))
      .toBeVisible()
    await expect
      .element(screen.getByText('Repartição de 1 pedido').first())
      .toBeVisible()
    await expect
      .element(screen.getByText('Margem líquida (clube)').first())
      .toBeVisible()

    // Edit Clube Café Especial price to 89,90
    await userEvent.click(
      screen.getByRole('button', { name: 'Editar plano' }).first()
    )
    const dialog = screen.getByRole('dialog')
    await expect.element(dialog).toBeVisible()

    const priceInput = dialog.getByLabelText('Valor mensal (R$)')
    await userEvent.clear(priceInput)
    await userEvent.fill(priceInput, '89,90')

    await userEvent.click(
      dialog.getByRole('button', { name: 'Salvar alterações' })
    )

    const updated = useCrmDataStore
      .getState()
      .plans.find((p) => p.id === 'plan-essencial')
    expect(updated?.priceCents).toBe(8990)
  })

  it('creates a new plan with inventory ingredients and toggles status', async () => {
    const screen = await render(<Plans />)

    await userEvent.click(screen.getByRole('button', { name: 'Novo plano' }))
    const dialog = screen.getByRole('dialog')

    await userEvent.fill(
      dialog.getByLabelText('Nome do plano'),
      'Edição Colecionador'
    )
    await userEvent.fill(
      dialog.getByLabelText('Nível'),
      'Nível 3 · Colecionador'
    )
    await userEvent.clear(dialog.getByLabelText('Valor mensal (R$)'))
    await userEvent.fill(dialog.getByLabelText('Valor mensal (R$)'), '189,90')

    await userEvent.click(
      dialog.getByText('Grão Torrado Catuaí Vermelho 250g')
    )
    await userEvent.click(dialog.getByRole('button', { name: 'Criar plano' }))

    await expect.element(screen.getByText('Edição Colecionador')).toBeVisible()
    await expect
      .element(screen.getByText('Nível 3 · Colecionador'))
      .toBeVisible()

    // Pause first plan
    await userEvent.click(
      screen.getByRole('button', { name: 'Pausar' }).first()
    )
    const paused = useCrmDataStore
      .getState()
      .plans.find((p) => p.id === 'plan-essencial')
    expect(paused?.status).toBe('pausado')
  })

  it('calculates exact 1-order breakdown in cents and kit availability', () => {
    const b = calculateOrderBreakdown(INITIAL_PLANS[0], INITIAL_INVENTORY)
    // 7990 gross: 4.99% = 399; 5% + 150 = 550; inputs = 2150+390+85+35 = 2660
    expect(b.grossCents).toBe(7990)
    expect(b.gatewayFeeCents).toBe(399)
    expect(b.platformFeeCents).toBe(550)
    expect(b.inputsCostCents).toBe(2660)
    expect(b.netMarginCents).toBe(7990 - 399 - 550 - 2660)
    expect(b.maxKitsAvailable).toBe(0)
    expect(b.limitingItemName).toBe('Grão Torrado Bourbon Amarelo 250g')
  })
})
