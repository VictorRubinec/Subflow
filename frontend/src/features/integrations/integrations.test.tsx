import { beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { INITIAL_COMPLAINTS } from '@/features/complaints/data/mock-complaints'
import { INITIAL_DELIVERIES } from '@/features/deliveries/data/mock-deliveries'
import {
  INITIAL_AVAILABLE_BALANCE_CENTS,
  INITIAL_FINANCE_TRANSACTIONS,
  INITIAL_PENDING_BALANCE_CENTS,
} from '@/features/finance/data/mock-finance'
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
  INITIAL_ALLOWED_ORIGINS,
  INITIAL_API_KEYS,
  INITIAL_CONNECTED_SITES,
  INITIAL_INTEGRATION_LOGS,
} from './data/mock-integrations'
import { Integrations } from './index'

describe('Integrations page', () => {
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
      connectedSites: structuredClone(INITIAL_CONNECTED_SITES),
      apiKeys: structuredClone(INITIAL_API_KEYS),
      allowedOrigins: structuredClone(INITIAL_ALLOWED_ORIGINS),
      webhookSecretSuffix: 'a71d',
      integrationLogs: structuredClone(INITIAL_INTEGRATION_LOGS),
    })
  })

  it('renders the 3 layers (Sites, Keys/CORS/Contracts, Monitor) and filters logs', async () => {
    const screen = await render(<Integrations />)

    await expect.element(screen.getByText('1 · Sites Conectados')).toBeVisible()
    await expect
      .element(screen.getByText('2 · Chaves de API, Domínios & Contratos'))
      .toBeVisible()
    await expect.element(screen.getByText('3 · Monitor & Logs')).toBeVisible()

    await expect
      .element(screen.getByText('Loja Principal').first())
      .toBeVisible()
    await expect
      .element(screen.getByText('POST /v1/subscriptions').first())
      .toBeVisible()

    // Filter logs by Falhas (1)
    await userEvent.click(screen.getByRole('button', { name: /Falhas \(1\)/ }))
    await expect
      .element(screen.getByText('shipment.in_transit (PED-2045)'))
      .toBeVisible()
  })

  it('connects a new site, adds API key, authorizes CORS origin, tests webhook and retries failed log', async () => {
    const screen = await render(<Integrations />)

    // 1. Connect new site
    await userEvent.click(
      screen.getByRole('button', { name: 'Conectar site' })
    )
    const siteDialog = screen.getByRole('dialog')
    await userEvent.fill(
      siteDialog.getByLabelText('Nome do site / loja'),
      'Parceiro Sul'
    )
    await userEvent.fill(
      siteDialog.getByLabelText('Domínio HTTPS (Origem)'),
      'https://parceirosul.com.br'
    )
    await userEvent.click(
      siteDialog.getByRole('button', { name: 'Conectar site' })
    )

    expect(
      useCrmDataStore
        .getState()
        .connectedSites.some((s) => s.name === 'Parceiro Sul')
    ).toBe(true)

    // 2. Authorize new CORS origin
    await userEvent.fill(
      screen.getByLabelText('Domínio HTTPS para autorizar'),
      'https://app.parceirosul.com.br'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Autorizar' }))
    expect(
      useCrmDataStore
        .getState()
        .allowedOrigins.some((o) => o.url === 'https://app.parceirosul.com.br')
    ).toBe(true)

    // 3. Generate new API key
    await userEvent.click(screen.getByRole('button', { name: 'Nova chave' }))
    const keyDialog = screen.getByRole('dialog')
    await userEvent.fill(
      keyDialog.getByLabelText('Identificação'),
      'Chave Parceiro Sul'
    )
    await userEvent.click(
      keyDialog.getByRole('button', { name: 'Gerar chave' })
    )
    expect(
      useCrmDataStore
        .getState()
        .apiKeys.some((k) => k.name === 'Chave Parceiro Sul')
    ).toBe(true)

    // 4. Trigger webhook test and retry failed HTTP 500
    await userEvent.click(
      screen.getByRole('button', { name: 'Testar' }).first()
    )
    await userEvent.click(screen.getByRole('button', { name: 'Reenviar' }))

    const retried = useCrmDataStore
      .getState()
      .integrationLogs.find((l) => l.id === 'log-3')
    expect(retried?.ok).toBe(true)
    expect(retried?.httpStatus).toBe(200)
  })
})
