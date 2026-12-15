export type InventoryBadgeVariant =
  | 'neutral'
  | 'brand'
  | 'info'
  | 'success'
  | 'warning'

export type InventoryStatus = 'estoque_ok' | 'estoque_baixo' | 'sem_estoque'
export type StockMovementType = 'entrada' | 'saida' | 'ajuste'

export interface InventoryCategoryItem {
  id: string
  name: string
  colorVariant: InventoryBadgeVariant
  defaultUnit: string
}

export interface InventorySupplier {
  id: string
  name: string
  contact: string
  leadTimeDays: number
}

export interface StockMovement {
  id: string
  itemId: string
  type: StockMovementType
  delta: number
  previousQty: number
  nextQty: number
  reason: string
  dateTime: string
}

export interface InventoryItem {
  id: string
  sku: string
  name: string
  categoryId: string
  supplierId: string | null
  unit: string
  quantity: number
  minQuantity: number
  unitCostCents?: number
  usedInPlans: string[]
  updatedAt: string
}

export function getInventoryStatus(
  quantity: number,
  minQuantity: number
): InventoryStatus {
  if (quantity <= 0) return 'sem_estoque'
  if (quantity <= minQuantity) return 'estoque_baixo'
  return 'estoque_ok'
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value
  if (/[",;\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}

export function buildInventoryCsv(
  rows: readonly InventoryItem[],
  categories: readonly InventoryCategoryItem[],
  suppliers: readonly InventorySupplier[]
): string {
  const header = [
    'SKU',
    'Insumo',
    'Categoria',
    'Fornecedor',
    'Saldo',
    'Minimo',
    'Unidade',
    'Custo Unitario',
    'Status',
    'Planos',
    'Atualizado em',
  ]

  const statusLabels: Record<InventoryStatus, string> = {
    estoque_ok: 'Normal',
    estoque_baixo: 'Estoque baixo',
    sem_estoque: 'Zerado',
  }

  const catMap = new Map(categories.map((c) => [c.id, c.name]))
  const supMap = new Map(suppliers.map((s) => [s.id, s.name]))

  const lines = rows.map((item) => {
    const status = getInventoryStatus(item.quantity, item.minQuantity)
    const costLabel =
      item.unitCostCents != null
        ? (item.unitCostCents / 100).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })
        : '—'
    return [
      item.sku,
      item.name,
      catMap.get(item.categoryId) ?? 'Sem categoria',
      item.supplierId ? (supMap.get(item.supplierId) ?? '—') : 'Sem fornecedor',
      String(item.quantity),
      String(item.minQuantity),
      item.unit,
      costLabel,
      statusLabels[status],
      item.usedInPlans.join(', ') || '—',
      item.updatedAt,
    ]
      .map(escapeCsvCell)
      .join(';')
  })

  return [header.map(escapeCsvCell).join(';'), ...lines].join('\n')
}

export const INITIAL_INVENTORY_CATEGORIES: InventoryCategoryItem[] = [
  {
    id: 'cat-graos',
    name: 'Café / Grãos',
    colorVariant: 'brand',
    defaultUnit: 'pct 250g',
  },
  {
    id: 'cat-embalagem',
    name: 'Embalagem',
    colorVariant: 'info',
    defaultUnit: 'un',
  },
  {
    id: 'cat-impresso',
    name: 'Impresso / Brinde',
    colorVariant: 'neutral',
    defaultUnit: 'un',
  },
]

export const INITIAL_INVENTORY_SUPPLIERS: InventorySupplier[] = [
  {
    id: 'sup-torrefacao',
    name: 'Torrefação Sul de Minas',
    contact: '(35) 99812-4410',
    leadTimeDays: 3,
  },
  {
    id: 'sup-embalagens',
    name: 'KraftBox Embalagens',
    contact: 'pedidos@kraftbox.com.br',
    leadTimeDays: 5,
  },
  {
    id: 'sup-grafica',
    name: 'Gráfica Raiz Print',
    contact: '(11) 98744-2209',
    leadTimeDays: 4,
  },
]

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'inv-1',
    sku: 'INS-GRAO-250',
    name: 'Grão Torrado Bourbon Amarelo 250g',
    categoryId: 'cat-graos',
    supplierId: 'sup-torrefacao',
    unit: 'pct 250g',
    quantity: 0,
    minQuantity: 40,
    unitCostCents: 2150,
    usedInPlans: ['Essencial'],
    updatedAt: '14/12/2026',
  },
  {
    id: 'inv-2',
    sku: 'INS-CX-RES',
    name: 'Caixa Rígida Edição Reserva',
    categoryId: 'cat-embalagem',
    supplierId: 'sup-embalagens',
    unit: 'un',
    quantity: 0,
    minQuantity: 30,
    unitCostCents: 680,
    usedInPlans: ['Reserva'],
    updatedAt: '14/12/2026',
  },
  {
    id: 'inv-3',
    sku: 'INS-MICRO-500',
    name: 'Microlote Sul de Minas 500g',
    categoryId: 'cat-graos',
    supplierId: 'sup-torrefacao',
    unit: 'pct 500g',
    quantity: 22,
    minQuantity: 25,
    unitCostCents: 4490,
    usedInPlans: ['Reserva'],
    updatedAt: '13/12/2026',
  },
  {
    id: 'inv-4',
    sku: 'INS-FILTRO-V60',
    name: 'Filtro de Papel V60 (30 un)',
    categoryId: 'cat-impresso',
    supplierId: 'sup-grafica',
    unit: 'cx',
    quantity: 18,
    minQuantity: 20,
    unitCostCents: 1290,
    usedInPlans: ['Reserva'],
    updatedAt: '13/12/2026',
  },
  {
    id: 'inv-5',
    sku: 'INS-CX-ESS',
    name: 'Caixa Kraft Clube Essencial',
    categoryId: 'cat-embalagem',
    supplierId: 'sup-embalagens',
    unit: 'un',
    quantity: 145,
    minQuantity: 50,
    unitCostCents: 390,
    usedInPlans: ['Essencial'],
    updatedAt: '12/12/2026',
  },
  {
    id: 'inv-6',
    sku: 'INS-FICHA-SENS',
    name: 'Ficha Sensorial Impressa',
    categoryId: 'cat-impresso',
    supplierId: 'sup-grafica',
    unit: 'un',
    quantity: 310,
    minQuantity: 80,
    unitCostCents: 85,
    usedInPlans: ['Essencial', 'Reserva'],
    updatedAt: '12/12/2026',
  },
  {
    id: 'inv-7',
    sku: 'INS-LACRE-SEG',
    name: 'Lacre Adesivo de Segurança',
    categoryId: 'cat-embalagem',
    supplierId: 'sup-embalagens',
    unit: 'un',
    quantity: 420,
    minQuantity: 100,
    unitCostCents: 35,
    usedInPlans: ['Essencial', 'Reserva'],
    updatedAt: '11/12/2026',
  },
  {
    id: 'inv-8',
    sku: 'INS-GRAO-CAT',
    name: 'Grão Torrado Catuaí Vermelho 250g',
    categoryId: 'cat-graos',
    supplierId: 'sup-torrefacao',
    unit: 'pct 250g',
    quantity: 86,
    minQuantity: 40,
    unitCostCents: 1990,
    usedInPlans: ['Essencial'],
    updatedAt: '11/12/2026',
  },
  {
    id: 'inv-9',
    sku: 'INS-ETIQUETA-TERM',
    name: 'Rolo Etiqueta Térmica 10x15cm',
    categoryId: 'cat-embalagem',
    supplierId: 'sup-grafica',
    unit: 'rolo',
    quantity: 9,
    minQuantity: 10,
    unitCostCents: 2450,
    usedInPlans: ['Essencial', 'Reserva'],
    updatedAt: '10/12/2026',
  },
  {
    id: 'inv-10',
    sku: 'INS-CARD-BOAS',
    name: 'Cartão de Boas-Vindas do Clube',
    categoryId: 'cat-impresso',
    supplierId: 'sup-grafica',
    unit: 'un',
    quantity: 190,
    minQuantity: 50,
    unitCostCents: 110,
    usedInPlans: ['Essencial', 'Reserva'],
    updatedAt: '09/12/2026',
  },
]

export const INITIAL_STOCK_MOVEMENTS: StockMovement[] = [
  {
    id: 'mov-1',
    itemId: 'inv-1',
    type: 'saida',
    delta: -18,
    previousQty: 18,
    nextQty: 0,
    reason: 'Separação do lote Ciclo 12/2026',
    dateTime: '14/12/2026 09:10',
  },
  {
    id: 'mov-2',
    itemId: 'inv-2',
    type: 'saida',
    delta: -12,
    previousQty: 12,
    nextQty: 0,
    reason: 'Separação Edição Reserva Ciclo 12/2026',
    dateTime: '14/12/2026 08:45',
  },
  {
    id: 'mov-3',
    itemId: 'inv-5',
    type: 'entrada',
    delta: 100,
    previousQty: 45,
    nextQty: 145,
    reason: 'Reposição KraftBox NF-4418',
    dateTime: '12/12/2026 14:20',
  },
  {
    id: 'mov-4',
    itemId: 'inv-3',
    type: 'ajuste',
    delta: -3,
    previousQty: 25,
    nextQty: 22,
    reason: 'Contagem física semanal (3 pacotes avariados)',
    dateTime: '13/12/2026 17:05',
  },
]
