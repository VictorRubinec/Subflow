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
import { INITIAL_PLANS } from '@/features/plans/data/mock-plans'
import { INITIAL_REVIEWS } from '@/features/reviews/data/mock-reviews'
import { INITIAL_SUBSCRIBERS } from '@/features/subscribers/data/mock-subscribers'
import { useCrmDataStore } from '@/stores/crm-data-store'
import {
  INITIAL_AVAILABLE_BALANCE_CENTS,
  INITIAL_FINANCE_TRANSACTIONS,
  INITIAL_PENDING_BALANCE_CENTS,
  buildFinanceCsv,
} from './data/mock-finance'
import { Finance } from './index'

describe('Finance page', () => {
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
      availableBalanceCents: INITIAL_AVAILABLE_BALANCE_CENTS,
      pendingBalanceCents: INITIAL_PENDING_BALANCE_CENTS,
      financeTransactions: structuredClone(INITIAL_FINANCE_TRANSACTIONS),
    })
  })

  it('renders balance KPIs, charts and statement, and filters by type and search', async () => {
    const screen = await render(<Finance />)

    await expect.element(screen.getByText('Saldo disponível')).toBeVisible()
    await expect.element(screen.getByText('R$ 18.420,50')).toBeVisible()
    await expect
      .element(screen.getByText('Evolução de Receita', { exact: true }))
      .toBeVisible()
    await expect
      .element(screen.getByText('Composição do Faturamento'))
      .toBeVisible()
    await expect
      .element(screen.getByText('Receita por Meio de Pagamento'))
      .toBeVisible()
    await expect
      .element(screen.getByText('Entradas vs. Saques (6 meses)'))
      .toBeVisible()

    // Filter by Saques
    await userEvent.click(screen.getByRole('button', { name: /Saques \(3\)/ }))
    await expect.element(screen.getByText('FIN-9046')).toBeVisible()

    // Search by FIN-9037
    const search = screen.getByLabelText('Buscar lançamentos financeiros')
    await userEvent.fill(search, 'FIN-9037')
    await expect.element(screen.getByText('FIN-9037')).toBeVisible()
  })

  it('requests a withdrawal via modal, deducts available balance and adds statement entry', async () => {
    const screen = await render(<Finance />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Solicitar saque' })
    )
    const dialog = screen.getByRole('dialog')
    await expect.element(dialog).toBeVisible()

    await userEvent.fill(dialog.getByLabelText('Valor do saque (R$)'), '1000,00')
    await userEvent.click(
      dialog.getByRole('button', { name: 'Confirmar saque' })
    )

    const state = useCrmDataStore.getState()
    expect(state.availableBalanceCents).toBe(
      INITIAL_AVAILABLE_BALANCE_CENTS - 100000
    )
    expect(state.financeTransactions[0].type).toBe('saque')
    expect(state.financeTransactions[0].status).toBe('processando')
    expect(state.financeTransactions[0].netCents).toBe(-100000)
  })

  it('builds CSV with formula-injection protection', () => {
    const csv = buildFinanceCsv([
      {
        ...INITIAL_FINANCE_TRANSACTIONS[0],
        description: '=HYPERLINK("http://evil")',
      },
    ])
    expect(csv).toContain(`"'=HYPERLINK(""http://evil"")"`)
  })
})
