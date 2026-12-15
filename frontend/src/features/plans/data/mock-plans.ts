import type { InventoryItem } from '@/features/inventory/data/mock-inventory'

export type PlanStatus = 'ativo' | 'pausado'

export interface PlanRecipeItem {
  inventoryItemId: string
  quantity: number
}

export interface SubscriptionPlan {
  id: string
  tierKey?: 'essencial' | 'reserva'
  name: string
  levelLabel: string
  description: string
  priceCents: number
  status: PlanStatus
  gatewayFeeBps: number
  platformFeeBps: number
  platformFixedCents: number
  recipe: PlanRecipeItem[]
  updatedAt: string
}

export interface OrderBreakdown {
  grossCents: number
  gatewayFeeCents: number
  platformFeeCents: number
  inputsCostCents: number
  netMarginCents: number
  gatewayPct: number
  platformPct: number
  inputsPct: number
  marginPct: number
  maxKitsAvailable: number | null
  limitingItemName: string | null
}

export function calculateOrderBreakdown(
  plan: Pick<
    SubscriptionPlan,
    | 'priceCents'
    | 'gatewayFeeBps'
    | 'platformFeeBps'
    | 'platformFixedCents'
    | 'recipe'
  >,
  inventory: readonly InventoryItem[]
): OrderBreakdown {
  const grossCents = Math.max(0, plan.priceCents)
  const gatewayFeeCents = Math.round((grossCents * plan.gatewayFeeBps) / 10000)
  const platformFeeCents =
    Math.round((grossCents * plan.platformFeeBps) / 10000) +
    plan.platformFixedCents

  const invMap = new Map(inventory.map((i) => [i.id, i]))
  let inputsCostCents = 0
  let maxKitsAvailable: number | null = null
  let limitingItemName: string | null = null

  for (const r of plan.recipe) {
    const item = invMap.get(r.inventoryItemId)
    if (!item || r.quantity <= 0) continue
    inputsCostCents += (item.unitCostCents ?? 0) * r.quantity
    const possible = Math.floor(item.quantity / r.quantity)
    if (maxKitsAvailable === null || possible < maxKitsAvailable) {
      maxKitsAvailable = possible
      limitingItemName = item.name
    }
  }

  const netMarginCents =
    grossCents - gatewayFeeCents - platformFeeCents - inputsCostCents

  const pct = (cents: number) =>
    grossCents > 0 ? Math.round((cents / grossCents) * 1000) / 10 : 0

  return {
    grossCents,
    gatewayFeeCents,
    platformFeeCents,
    inputsCostCents,
    netMarginCents,
    gatewayPct: pct(gatewayFeeCents),
    platformPct: pct(platformFeeCents),
    inputsPct: pct(inputsCostCents),
    marginPct: pct(netMarginCents),
    maxKitsAvailable,
    limitingItemName,
  }
}

export const INITIAL_PLANS: SubscriptionPlan[] = [
  {
    id: 'plan-essencial',
    tierKey: 'essencial',
    name: 'Clube Café Especial',
    levelLabel: 'Nível 1 · Essencial',
    description:
      'Seleção mensal de 250g de grão torrado especial com ficha sensorial.',
    priceCents: 7990,
    status: 'ativo',
    gatewayFeeBps: 499,
    platformFeeBps: 500,
    platformFixedCents: 150,
    recipe: [
      { inventoryItemId: 'inv-1', quantity: 1 },
      { inventoryItemId: 'inv-5', quantity: 1 },
      { inventoryItemId: 'inv-6', quantity: 1 },
      { inventoryItemId: 'inv-7', quantity: 1 },
    ],
    updatedAt: '10/12/2026',
  },
  {
    id: 'plan-reserva',
    tierKey: 'reserva',
    name: 'Edição Reserva',
    levelLabel: 'Nível 2 · Reserva',
    description:
      'Microlote de 500g de safra limitada com filtros V60 e embalagem rígida.',
    priceCents: 13990,
    status: 'ativo',
    gatewayFeeBps: 499,
    platformFeeBps: 500,
    platformFixedCents: 150,
    recipe: [
      { inventoryItemId: 'inv-3', quantity: 1 },
      { inventoryItemId: 'inv-2', quantity: 1 },
      { inventoryItemId: 'inv-4', quantity: 1 },
      { inventoryItemId: 'inv-6', quantity: 1 },
      { inventoryItemId: 'inv-7', quantity: 1 },
    ],
    updatedAt: '10/12/2026',
  },
]
