import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatCurrencyCents } from '@/features/subscribers/data/mock-subscribers'
import { cn } from '@/lib/utils'
import { useCrmDataStore } from '@/stores/crm-data-store'
import {
  calculateOrderBreakdown,
  type PlanRecipeItem,
  type SubscriptionPlan,
} from '../data/mock-plans'

interface PlanFormModalProps {
  open: boolean
  plan: SubscriptionPlan | null
  onOpenChange: (open: boolean) => void
}

export function PlanFormModal({ open, plan, onOpenChange }: PlanFormModalProps) {
  return (
    <PlanFormInner
      key={`${open}-${plan?.id ?? 'new'}`}
      open={open}
      plan={plan}
      onOpenChange={onOpenChange}
    />
  )
}

function PlanFormInner({ open, plan, onOpenChange }: PlanFormModalProps) {
  const inventory = useCrmDataStore((s) => s.inventory)
  const addPlan = useCrmDataStore((s) => s.addPlan)
  const updatePlan = useCrmDataStore((s) => s.updatePlan)

  const [name, setName] = useState(plan?.name ?? '')
  const [levelLabel, setLevelLabel] = useState(plan?.levelLabel ?? '')
  const [description, setDescription] = useState(plan?.description ?? '')
  const [priceBrl, setPriceBrl] = useState(
    plan ? (plan.priceCents / 100).toFixed(2).replace('.', ',') : '99,90'
  )
  const [recipe, setRecipe] = useState<PlanRecipeItem[]>(
    plan ? structuredClone(plan.recipe) : []
  )

  const gatewayFeeBps = plan?.gatewayFeeBps ?? 499
  const platformFeeBps = plan?.platformFeeBps ?? 500
  const platformFixedCents = plan?.platformFixedCents ?? 150

  const parsedPrice = Number(priceBrl.replace(',', '.'))
  const priceCents =
    !Number.isNaN(parsedPrice) && parsedPrice > 0
      ? Math.round(parsedPrice * 100)
      : 0

  const preview = useMemo(
    () =>
      calculateOrderBreakdown(
        {
          priceCents,
          gatewayFeeBps,
          platformFeeBps,
          platformFixedCents,
          recipe,
        },
        inventory
      ),
    [
      priceCents,
      gatewayFeeBps,
      platformFeeBps,
      platformFixedCents,
      recipe,
      inventory,
    ]
  )

  const recipeMap = useMemo(
    () => new Map(recipe.map((r) => [r.inventoryItemId, r.quantity])),
    [recipe]
  )

  const toggleIngredient = (itemId: string, checked: boolean) => {
    setRecipe((prev) => {
      if (checked) {
        if (prev.some((r) => r.inventoryItemId === itemId)) return prev
        return [...prev, { inventoryItemId: itemId, quantity: 1 }]
      }
      return prev.filter((r) => r.inventoryItemId !== itemId)
    })
  }

  const updateIngredientQty = (itemId: string, qty: number) => {
    const safeQty = Math.max(1, qty)
    setRecipe((prev) =>
      prev.map((r) =>
        r.inventoryItemId === itemId ? { ...r, quantity: safeQty } : r
      )
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !levelLabel.trim() || priceCents <= 0) return

    const payload = {
      name: name.trim(),
      levelLabel: levelLabel.trim(),
      description: description.trim() || 'Assinatura mensal do clube.',
      priceCents,
      status: plan?.status ?? ('ativo' as const),
      gatewayFeeBps,
      platformFeeBps,
      platformFixedCents,
      recipe,
    }

    if (plan) {
      updatePlan(plan.id, payload)
      toast.success(`Plano "${payload.name}" atualizado.`)
    } else {
      addPlan(payload)
      toast.success(`Plano "${payload.name}" criado.`)
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[88vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl'>
        <form onSubmit={handleSubmit} className='flex min-h-0 flex-1 flex-col'>
          <DialogHeader className='border-b border-border px-5 pt-5 pb-4'>
            <DialogTitle className='font-jakarta text-base font-bold'>
              {plan ? `Editar plano · ${plan.name}` : 'Novo plano'}
            </DialogTitle>
            <DialogDescription className='text-xs'>
              Defina o valor mensal, os insumos que compõem cada envio e confira
              a repartição de 1 pedido.
            </DialogDescription>
          </DialogHeader>

          <div className='flex-1 space-y-4 overflow-y-auto p-5 text-xs'>
            <div className='grid gap-3 sm:grid-cols-[1fr_180px_130px]'>
              <div className='space-y-1.5'>
                <Label htmlFor='plan-name' className='text-xs'>
                  Nome do plano
                </Label>
                <Input
                  id='plan-name'
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder='Ex.: Edição Colecionador'
                  className='h-8 text-xs'
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='plan-level' className='text-xs'>
                  Nível
                </Label>
                <Input
                  id='plan-level'
                  required
                  value={levelLabel}
                  onChange={(e) => setLevelLabel(e.target.value)}
                  placeholder='Nível 3 · Colecionador'
                  className='h-8 text-xs'
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='plan-price' className='text-xs'>
                  Valor mensal (R$)
                </Label>
                <Input
                  id='plan-price'
                  required
                  value={priceBrl}
                  onChange={(e) => setPriceBrl(e.target.value)}
                  placeholder='99,90'
                  className='h-8 font-mono text-xs'
                />
              </div>
            </div>

            <div className='space-y-1.5'>
              <Label htmlFor='plan-desc' className='text-xs'>
                Descrição curta
              </Label>
              <Input
                id='plan-desc'
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder='Resumo do que o assinante recebe neste plano...'
                className='h-8 text-xs'
              />
            </div>

            {/* Prévia ao vivo da repartição de 1 pedido */}
            <div className='space-y-3 rounded-lg border border-border bg-muted/25 p-3.5'>
              <div className='flex items-center justify-between gap-2'>
                <span className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                  Prévia: repartição de 1 pedido
                </span>
                <span className='font-mono font-semibold text-foreground tabular-nums'>
                  {formatCurrencyCents(preview.grossCents)}
                </span>
              </div>

              <div
                aria-hidden='true'
                className='flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted'
              >
                <div
                  className='bg-success'
                  style={{ width: `${Math.max(0, preview.marginPct)}%` }}
                />
                <div
                  className='bg-primary'
                  style={{ width: `${preview.inputsPct}%` }}
                />
                <div
                  className='bg-info'
                  style={{ width: `${preview.platformPct}%` }}
                />
                <div
                  className='bg-warning'
                  style={{ width: `${preview.gatewayPct}%` }}
                />
              </div>

              <div className='grid grid-cols-2 divide-y divide-border/70 rounded-md border border-border bg-background sm:grid-cols-4 sm:divide-x sm:divide-y-0'>
                <div className='space-y-0.5 px-3 py-2.5'>
                  <div className='flex items-center gap-1.5 text-[10.5px] text-muted-foreground'>
                    <span
                      aria-hidden='true'
                      className='size-1.5 shrink-0 rounded-full bg-success'
                    />
                    Margem líquida
                  </div>
                  <div
                    className={cn(
                      'font-mono text-xs font-bold tabular-nums',
                      preview.netMarginCents >= 0
                        ? 'text-success-foreground'
                        : 'text-danger-foreground'
                    )}
                  >
                    {formatCurrencyCents(preview.netMarginCents)}
                  </div>
                  <div className='font-mono text-[11px] text-muted-foreground tabular-nums'>
                    {preview.marginPct.toFixed(1).replace('.', ',')}%
                  </div>
                </div>
                <div className='space-y-0.5 px-3 py-2.5'>
                  <div className='flex items-center gap-1.5 text-[10.5px] text-muted-foreground'>
                    <span
                      aria-hidden='true'
                      className='size-1.5 shrink-0 rounded-full bg-primary'
                    />
                    Insumos
                  </div>
                  <div className='font-mono text-xs font-semibold tabular-nums'>
                    {formatCurrencyCents(preview.inputsCostCents)}
                  </div>
                  <div className='font-mono text-[11px] text-muted-foreground tabular-nums'>
                    {preview.inputsPct.toFixed(1).replace('.', ',')}%
                  </div>
                </div>
                <div className='space-y-0.5 px-3 py-2.5'>
                  <div className='flex items-center gap-1.5 text-[10.5px] text-muted-foreground'>
                    <span
                      aria-hidden='true'
                      className='size-1.5 shrink-0 rounded-full bg-info'
                    />
                    Taxa plataforma
                  </div>
                  <div className='font-mono text-xs font-semibold tabular-nums'>
                    {formatCurrencyCents(preview.platformFeeCents)}
                  </div>
                  <div className='font-mono text-[11px] text-muted-foreground tabular-nums'>
                    {preview.platformPct.toFixed(1).replace('.', ',')}%
                  </div>
                </div>
                <div className='space-y-0.5 px-3 py-2.5'>
                  <div className='flex items-center gap-1.5 text-[10.5px] text-muted-foreground'>
                    <span
                      aria-hidden='true'
                      className='size-1.5 shrink-0 rounded-full bg-warning'
                    />
                    Taxa pagamento
                  </div>
                  <div className='font-mono text-xs font-semibold tabular-nums'>
                    {formatCurrencyCents(preview.gatewayFeeCents)}
                  </div>
                  <div className='font-mono text-[11px] text-muted-foreground tabular-nums'>
                    {preview.gatewayPct.toFixed(1).replace('.', ',')}%
                  </div>
                </div>
              </div>
            </div>

            {/* Composição de Insumos */}
            <div className='space-y-2'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <span className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                  Composição do pacote (insumos por pedido)
                </span>
                <span className='font-mono text-[11px] text-muted-foreground tabular-nums'>
                  {recipe.length} selecionado(s) ·{' '}
                  {formatCurrencyCents(preview.inputsCostCents)}
                </span>
              </div>
              <div className='max-h-60 divide-y divide-border overflow-y-auto rounded-lg border border-border'>
                {inventory.map((item) => {
                  const qty = recipeMap.get(item.id)
                  const selected = qty !== undefined
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        'flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-muted/40',
                        selected && 'bg-brand-soft/20'
                      )}
                    >
                      <label className='flex min-w-0 flex-1 cursor-pointer items-center gap-2.5'>
                        <Checkbox
                          checked={selected}
                          onCheckedChange={(checked) =>
                            toggleIngredient(item.id, checked === true)
                          }
                        />
                        <span
                          title={item.name}
                          className='truncate font-medium text-foreground'
                        >
                          {item.name}
                        </span>
                      </label>
                      <span className='w-18 shrink-0 text-right font-mono text-[11px] text-muted-foreground tabular-nums'>
                        {item.unitCostCents != null
                          ? formatCurrencyCents(item.unitCostCents)
                          : '—'}
                      </span>
                      <div className='flex w-24 shrink-0 items-center justify-end gap-1.5'>
                        {selected ? (
                          <>
                            <span className='text-[11px] text-muted-foreground'>
                              Qtd:
                            </span>
                            <Input
                              type='number'
                              min={1}
                              value={qty}
                              onChange={(e) =>
                                updateIngredientQty(
                                  item.id,
                                  Number(e.target.value)
                                )
                              }
                              aria-label={`Quantidade de ${item.name}`}
                              className='h-7 w-14 text-center font-mono text-xs'
                            />
                          </>
                        ) : (
                          <span className='font-mono text-[11px] text-muted-foreground/50'>
                            —
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <DialogFooter className='border-t border-border bg-muted/20 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between'>
            <span className='text-[11px] text-muted-foreground'>
              {recipe.length} insumo(s) · Margem{' '}
              <strong className='font-mono text-foreground'>
                {preview.marginPct.toFixed(1).replace('.', ',')}%
              </strong>
            </span>
            <div className='flex items-center justify-end gap-2'>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button type='submit' size='sm' disabled={priceCents <= 0}>
                {plan ? 'Salvar alterações' : 'Criar plano'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
