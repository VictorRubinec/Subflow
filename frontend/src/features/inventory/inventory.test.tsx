import { beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { INITIAL_DELIVERIES } from '@/features/deliveries/data/mock-deliveries'
import { INITIAL_REVIEWS } from '@/features/reviews/data/mock-reviews'
import { INITIAL_SUBSCRIBERS } from '@/features/subscribers/data/mock-subscribers'
import { useCrmDataStore } from '@/stores/crm-data-store'
import {
  INITIAL_INVENTORY,
  INITIAL_INVENTORY_CATEGORIES,
  INITIAL_INVENTORY_SUPPLIERS,
  INITIAL_STOCK_MOVEMENTS,
  buildInventoryCsv,
} from './data/mock-inventory'
import { Inventory } from './index'

describe('Inventory page', () => {
  beforeEach(() => {
    useCrmDataStore.setState({
      subscribers: structuredClone(INITIAL_SUBSCRIBERS),
      deliveries: structuredClone(INITIAL_DELIVERIES),
      reviews: structuredClone(INITIAL_REVIEWS),
      inventory: structuredClone(INITIAL_INVENTORY),
      inventoryCategories: structuredClone(INITIAL_INVENTORY_CATEGORIES),
      inventorySuppliers: structuredClone(INITIAL_INVENTORY_SUPPLIERS),
      stockMovements: structuredClone(INITIAL_STOCK_MOVEMENTS),
    })
  })

  it('registers stock entry on INS-GRAO-250, unlocks PED-2046 and records history', async () => {
    const screen = await render(<Inventory />)

    await expect
      .element(screen.getByText('Grão Torrado Bourbon Amarelo 250g'))
      .toBeVisible()

    // Filter by Zerado
    await userEvent.click(screen.getByRole('button', { name: /^Zerado \(/ }))
    await expect.element(screen.getByText('INS-GRAO-250')).toBeVisible()

    // Open detail/movement modal for INS-GRAO-250
    await userEvent.click(
      screen.getByRole('button', { name: 'Movimentar' }).first()
    )
    const dialog = screen.getByRole('dialog')
    await expect
      .element(dialog.getByText(/aguardando este insumo/))
      .toBeVisible()

    await userEvent.fill(
      dialog.getByLabelText('Motivo / Observação'),
      'Compra NF-9910'
    )
    await userEvent.click(
      dialog.getByRole('button', { name: 'Confirmar movimentação' })
    )

    // Verify PED-2046 unlocked in store
    const updatedOrder = useCrmDataStore
      .getState()
      .deliveries.find((d) => d.orderCode === 'PED-2046')
    expect(updatedOrder?.stage).toBe('confeccao')
    expect(updatedOrder?.stageStep).toBe(3)

    // Verify movement appears in Histórico tab
    await userEvent.click(dialog.getByRole('button', { name: /^Histórico/ }))
    await expect.element(dialog.getByText(/Compra NF-9910/)).toBeVisible()
  })

  it('creates a new category and supplier, then creates an inventory item using them', async () => {
    const screen = await render(<Inventory />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Categorias & Fornecedores' })
    )
    const taxDialog = screen.getByRole('dialog')

    // Create category
    await userEvent.fill(
      taxDialog.getByLabelText('Nome da categoria'),
      'Acessórios'
    )
    await userEvent.click(
      taxDialog.getByRole('button', { name: 'Adicionar categoria' })
    )
    await expect.element(taxDialog.getByText('Acessórios')).toBeVisible()

    // Switch to Fornecedores and create supplier
    await userEvent.click(
      taxDialog.getByRole('button', { name: /^Fornecedores/ })
    )
    await userEvent.fill(
      taxDialog.getByLabelText('Nome do fornecedor'),
      'Fazenda Alta Mogiana'
    )
    await userEvent.fill(
      taxDialog.getByLabelText('Contato (WhatsApp ou e-mail)'),
      'contato@altamogiana.com.br'
    )
    await userEvent.click(
      taxDialog.getByRole('button', { name: 'Adicionar fornecedor' })
    )
    await expect
      .element(taxDialog.getByText('Fazenda Alta Mogiana'))
      .toBeVisible()

    await userEvent.click(taxDialog.getByRole('button', { name: 'Fechar' }))

    // Create item selecting the new category and supplier
    await userEvent.click(screen.getByRole('button', { name: 'Novo insumo' }))
    const formDialog = screen.getByRole('dialog')
    await userEvent.fill(
      formDialog.getByLabelText('Nome do insumo'),
      'Colher Dosadora Inox'
    )
    await userEvent.fill(
      formDialog.getByLabelText('Código SKU'),
      'INS-COLHER-INOX'
    )

    await userEvent.click(
      formDialog.getByLabelText('Categoria do insumo')
    )
    await userEvent.click(screen.getByRole('option', { name: 'Acessórios' }))

    await userEvent.click(
      formDialog.getByLabelText('Fornecedor do insumo')
    )
    await userEvent.click(
      screen.getByRole('option', { name: 'Fazenda Alta Mogiana' })
    )

    await userEvent.click(
      formDialog.getByRole('button', { name: 'Cadastrar insumo' })
    )

    await expect
      .element(screen.getByText('Colher Dosadora Inox'))
      .toBeVisible()
    await expect
      .element(screen.getByText('Fazenda Alta Mogiana').first())
      .toBeVisible()
  })

  it('builds CSV resolving dynamic category and supplier names safely', () => {
    const csv = buildInventoryCsv(
      [
        {
          ...INITIAL_INVENTORY[0],
          name: '=IMPORTXML()',
        },
      ],
      INITIAL_INVENTORY_CATEGORIES,
      INITIAL_INVENTORY_SUPPLIERS
    )

    expect(csv).toContain('SKU;Insumo;Categoria;Fornecedor;Saldo')
    expect(csv).toContain('Café / Grãos')
    expect(csv).toContain('Torrefação Sul de Minas')
    expect(csv).toContain("'=IMPORTXML()")
  })
})
