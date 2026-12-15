import { useMemo, useState } from 'react'
import { PauseCircle, Pencil, PlayCircle, Plus, Search, X } from 'lucide-react'
import { toast } from 'sonner'
import {
  PageHeader,
  SegmentedControl,
  StatusBadge,
  type SegmentedOption,
} from '@/components/subflow'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { formatCurrencyCents } from '@/features/subscribers/data/mock-subscribers'
import { cn } from '@/lib/utils'
import { useCrmDataStore } from '@/stores/crm-data-store'
import { PlanFormModal } from './components/plan-form-modal'
import {
  calculateOrderBreakdown,
  type PlanStatus,
  type SubscriptionPlan,
} from './data/mock-plans'

type StatusFilter = 'todos' | PlanStatus

export function Plans() {
  const plans = useCrmDataStore((s) => s.plans)
  const inventory = useCrmDataStore((s) => s.inventory)
  const subscribers = useCrmDataStore((s) => s.subscribers)
  const togglePlanStatus = useCrmDataStore((s) => s.togglePlanStatus)

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos')
  const [searchQuery, setSearchQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null)

  const inventoryMap = useMemo(
    () => new Map(inventory.map((i) => [i.id, i])),
    [inventory]
  )

  const counts = useMemo(() => {
    let ativo = 0
    let pausado = 0
    for (const p of plans) {
      if (p.status === 'ativo') ativo++
      else pausado++
    }
    return {
      todos: plans.length,
      ativo,
      pausado,
    }
  }, [plans])

  const filterOptions: readonly SegmentedOption<StatusFilter>[] = [
    { value: 'todos', label: `Todos (${counts.todos})` },
    { value: 'ativo', label: `Ativos (${counts.ativo})` },
    { value: 'pausado', label: `Pausados (${counts.pausado})` },
  ]

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return plans.filter((p) => {
      if (statusFilter !== 'todos' && p.status !== statusFilter) return false
      if (q) {
        const hay = `${p.name} ${p.levelLabel} ${p.description}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [plans, statusFilter, searchQuery])

  const hasActiveFilters = statusFilter !== 'todos' || searchQuery.trim() !== ''

  return (
    <div className='space-y-4'>
      <PageHeader
        title='Planos'
        description='Gerencie os planos do clube, composição de insumos e a repartição de cada pedido.'
        actions={
          <Button
            type='button'
            size='sm'
            onClick={() => {
              setEditingPlan(null)
              setFormOpen(true)
            }}
          >
            <Plus className='size-3.5' aria-hidden='true' />
            Novo plano
          </Button>
        }
      />

      {/* Filtros */}
      <div className='flex flex-wrap items-center justify-between gap-2.5'>
        <div className='flex flex-wrap items-center gap-2.5'>
          <SegmentedControl
            ariaLabel='Filtrar planos por status'
            options={filterOptions}
            value={statusFilter}
            onValueChange={setStatusFilter}
          />
          <div className='relative w-full sm:w-64'>
            <Search
              aria-hidden='true'
              className='pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground'
            />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Buscar plano ou nível'
              aria-label='Buscar planos'
              className='h-8 pl-8 text-xs'
            />
          </div>
        </div>

        {hasActiveFilters && (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={() => {
              setStatusFilter('todos')
              setSearchQuery('')
            }}
          >
            <X className='size-3.5' aria-hidden='true' />
            Limpar filtros
          </Button>
        )}
      </div>

      {/* Lista de Planos */}
      {filtered.length === 0 ? (
        <Card className='border-dashed bg-muted/30 py-10 text-center'>
          <CardContent className='flex flex-col items-center gap-2'>
            <p className='font-jakarta text-sm font-bold'>
              Nenhum plano encontrado
            </p>
            <p className='text-xs text-muted-foreground'>
              Nenhum plano corresponde aos filtros aplicados.
            </p>
            {hasActiveFilters && (
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => {
                  setStatusFilter('todos')
                  setSearchQuery('')
                }}
                className='mt-1'
              >
                Limpar filtros
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className='grid gap-4 lg:grid-cols-2'>
          {filtered.map((plan) => {
            const breakdown = calculateOrderBreakdown(plan, inventory)
            const activeSubsCount = plan.tierKey
              ? subscribers.filter(
                  (s) => s.tier === plan.tierKey && s.status === 'ativo'
                ).length
              : 0

            const safeMarginBar = Math.max(0, breakdown.marginPct)
            const fmtPct = (v: number) => `${v.toFixed(1).replace('.', ',')}%`

            return (
              <Card
                key={plan.id}
                className='flex flex-col gap-0 overflow-hidden py-0'
              >
                <CardHeader className='space-y-2.5 border-b border-border px-5 py-4 pb-4!'>
                  <div className='flex flex-wrap items-start justify-between gap-3'>
                    <div className='space-y-1'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <CardTitle className='font-jakarta text-base font-bold'>
                          {plan.name}
                        </CardTitle>
                        <StatusBadge status={plan.status} />
                      </div>
                      <div className='flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
                        <Badge variant='brand'>{plan.levelLabel}</Badge>
                        {plan.tierKey && (
                          <span>{activeSubsCount} assinante(s) ativo(s)</span>
                        )}
                      </div>
                    </div>

                    <div className='text-right'>
                      <div className='font-mono text-2xl font-bold tracking-tight tabular-nums'>
                        {formatCurrencyCents(plan.priceCents)}
                      </div>
                      <div className='text-[11px] text-muted-foreground'>
                        por pedido mensal
                      </div>
                    </div>
                  </div>

                  <p className='text-xs leading-relaxed text-muted-foreground'>
                    {plan.description}
                  </p>
                </CardHeader>

                <CardContent className='flex flex-1 flex-col gap-5 px-5 py-4 text-xs'>
                  {/* Repartição de 1 pedido */}
                  <div className='space-y-3 rounded-lg border border-border/80 bg-muted/20 p-3.5'>
                    <div className='flex flex-wrap items-center justify-between gap-2'>
                      <span className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                        Repartição de 1 pedido
                      </span>
                      <span className='font-mono text-[11px] text-muted-foreground tabular-nums'>
                        Base {formatCurrencyCents(breakdown.grossCents)}
                      </span>
                    </div>

                    {/* Barra proporcional */}
                    <div
                      aria-hidden='true'
                      className='flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted'
                    >
                      <div
                        className='bg-success'
                        style={{ width: `${safeMarginBar}%` }}
                        title={`Margem líquida: ${fmtPct(breakdown.marginPct)}`}
                      />
                      <div
                        className='bg-primary'
                        style={{ width: `${breakdown.inputsPct}%` }}
                        title={`Insumos: ${fmtPct(breakdown.inputsPct)}`}
                      />
                      <div
                        className='bg-info'
                        style={{ width: `${breakdown.platformPct}%` }}
                        title={`Taxa plataforma: ${fmtPct(breakdown.platformPct)}`}
                      />
                      <div
                        className='bg-warning'
                        style={{ width: `${breakdown.gatewayPct}%` }}
                        title={`Taxa pagamento: ${fmtPct(breakdown.gatewayPct)}`}
                      />
                    </div>

                    <div className='divide-y divide-border/60'>
                      <div className='flex items-center justify-between gap-2 pb-2'>
                        <span className='flex items-center gap-2 font-medium text-foreground'>
                          <span
                            aria-hidden='true'
                            className='size-2 shrink-0 rounded-full bg-success'
                          />
                          Margem líquida (clube)
                        </span>
                        <span
                          className={cn(
                            'font-mono text-sm font-bold tabular-nums',
                            breakdown.netMarginCents >= 0
                              ? 'text-success-foreground'
                              : 'text-danger-foreground'
                          )}
                        >
                          {formatCurrencyCents(breakdown.netMarginCents)}{' '}
                          <span className='text-[11px] font-normal text-muted-foreground'>
                            ({fmtPct(breakdown.marginPct)})
                          </span>
                        </span>
                      </div>

                      <div className='flex items-center justify-between gap-2 py-2'>
                        <span className='flex items-center gap-2 text-muted-foreground'>
                          <span
                            aria-hidden='true'
                            className='size-2 shrink-0 rounded-full bg-primary'
                          />
                          Custo dos insumos
                        </span>
                        <span className='font-mono font-semibold tabular-nums'>
                          {formatCurrencyCents(breakdown.inputsCostCents)}{' '}
                          <span className='text-[11px] font-normal text-muted-foreground'>
                            ({fmtPct(breakdown.inputsPct)})
                          </span>
                        </span>
                      </div>

                      <div className='flex items-center justify-between gap-2 py-2'>
                        <span className='flex items-center gap-2 text-muted-foreground'>
                          <span
                            aria-hidden='true'
                            className='size-2 shrink-0 rounded-full bg-info'
                          />
                          Taxa da plataforma
                        </span>
                        <span className='font-mono font-semibold tabular-nums'>
                          {formatCurrencyCents(breakdown.platformFeeCents)}{' '}
                          <span className='text-[11px] font-normal text-muted-foreground'>
                            ({fmtPct(breakdown.platformPct)})
                          </span>
                        </span>
                      </div>

                      <div className='flex items-center justify-between gap-2 pt-2'>
                        <span className='flex items-center gap-2 text-muted-foreground'>
                          <span
                            aria-hidden='true'
                            className='size-2 shrink-0 rounded-full bg-warning'
                          />
                          Taxa de pagamento
                        </span>
                        <span className='font-mono font-semibold tabular-nums'>
                          {formatCurrencyCents(breakdown.gatewayFeeCents)}{' '}
                          <span className='text-[11px] font-normal text-muted-foreground'>
                            ({fmtPct(breakdown.gatewayPct)})
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Composição & Estoque */}
                  <div className='space-y-2.5'>
                    <div className='flex flex-wrap items-center justify-between gap-2'>
                      <span className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                        Composição ({plan.recipe.length} insumos)
                      </span>
                      {breakdown.maxKitsAvailable !== null &&
                        (breakdown.maxKitsAvailable === 0 ? (
                          <Badge variant='danger'>Sem estoque</Badge>
                        ) : (
                          <span className='font-mono text-[11px] text-muted-foreground'>
                            {breakdown.maxKitsAvailable} kit(s) disponíveis
                          </span>
                        ))}
                    </div>

                    {plan.recipe.length === 0 ? (
                      <p className='text-[11px] text-muted-foreground'>
                        Nenhum insumo vinculado a este plano.
                      </p>
                    ) : (
                      <div className='divide-y divide-border/60 overflow-hidden rounded-lg border border-border/70 bg-background/50'>
                        {plan.recipe.map((r) => {
                          const item = inventoryMap.get(r.inventoryItemId)
                          if (!item) return null
                          const outOfStock = item.quantity <= 0
                          return (
                            <div
                              key={r.inventoryItemId}
                              className={cn(
                                'flex items-center justify-between gap-2 px-3 py-2',
                                outOfStock && 'bg-danger-soft/30'
                              )}
                            >
                              <div className='flex min-w-0 items-center gap-2'>
                                <span className='shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground tabular-nums'>
                                  {r.quantity}×
                                </span>
                                <span
                                  title={item.name}
                                  className='truncate font-medium text-foreground'
                                >
                                  {item.name}
                                </span>
                              </div>
                              {outOfStock ? (
                                <Badge variant='danger' className='shrink-0'>
                                  Sem estoque
                                </Badge>
                              ) : (
                                <span className='shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums'>
                                  {item.unitCostCents != null
                                    ? formatCurrencyCents(item.unitCostCents)
                                    : `${item.quantity} disp.`}
                                </span>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </CardContent>

                {/* Rodapé fixo */}
                <div className='mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/20 px-5 py-3'>
                  <span className='text-[11px] text-muted-foreground'>
                    Atualizado em {plan.updatedAt}
                  </span>
                  <div className='flex items-center gap-2'>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={() => {
                        togglePlanStatus(plan.id)
                        toast.success(
                          plan.status === 'ativo'
                            ? `Plano "${plan.name}" pausado.`
                            : `Plano "${plan.name}" reativado.`
                        )
                      }}
                    >
                      {plan.status === 'ativo' ? (
                        <>
                          <PauseCircle
                            className='size-3.5'
                            aria-hidden='true'
                          />
                          Pausar
                        </>
                      ) : (
                        <>
                          <PlayCircle
                            className='size-3.5'
                            aria-hidden='true'
                          />
                          Ativar
                        </>
                      )}
                    </Button>
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={() => {
                        setEditingPlan(plan)
                        setFormOpen(true)
                      }}
                      className='border-brand-border bg-brand-soft/60 text-brand-text hover:bg-brand-soft hover:text-brand-text'
                    >
                      <Pencil className='size-3.5' aria-hidden='true' />
                      Editar plano
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <PlanFormModal
        open={formOpen}
        plan={editingPlan}
        onOpenChange={setFormOpen}
      />
    </div>
  )
}
