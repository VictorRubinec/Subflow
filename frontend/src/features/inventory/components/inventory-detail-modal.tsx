import { useState } from 'react'
import { ArrowDownCircle, ArrowUpCircle, ChevronRight, SlidersHorizontal } from 'lucide-react'
import {
  SegmentedControl,
  StatusBadge,
  type SegmentedOption,
} from '@/components/subflow'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
  getInventoryStatus,
  type StockMovementType,
} from '../data/mock-inventory'

type DetailTab = 'resumo' | 'historico'

interface InventoryDetailModalProps {
  itemId: string | null
  onClose: () => void
  onOpenOrder: (orderCode: string) => void
}

const MOVEMENT_LABELS: Record<StockMovementType, string> = {
  entrada: 'Entrada',
  saida: 'Saída',
  ajuste: 'Ajuste',
}

export function InventoryDetailModal({
  itemId,
  onClose,
  onOpenOrder,
}: InventoryDetailModalProps) {
  return (
    <DetailModalInner
      key={itemId ?? 'closed'}
      itemId={itemId}
      onClose={onClose}
      onOpenOrder={onOpenOrder}
    />
  )
}

function DetailModalInner({
  itemId,
  onClose,
  onOpenOrder,
}: InventoryDetailModalProps) {
  const [tab, setTab] = useState<DetailTab>('resumo')
  const [moveType, setMoveType] = useState<StockMovementType>('entrada')
  const [amount, setAmount] = useState('50')
  const [reason, setReason] = useState('')

  const item = useCrmDataStore((s) =>
    s.inventory.find((i) => i.id === itemId) ?? null
  )
  const categories = useCrmDataStore((s) => s.inventoryCategories)
  const suppliers = useCrmDataStore((s) => s.inventorySuppliers)
  const deliveries = useCrmDataStore((s) => s.deliveries)
  const stockMovements = useCrmDataStore((s) => s.stockMovements)
  const registerStockMovement = useCrmDataStore((s) => s.registerStockMovement)

  if (!item) {
    return (
      <Dialog open={false} onOpenChange={(open) => !open && onClose()}>
        <DialogContent />
      </Dialog>
    )
  }

  const category = categories.find((c) => c.id === item.categoryId)
  const supplier = item.supplierId
    ? suppliers.find((s) => s.id === item.supplierId)
    : null
  const status = getInventoryStatus(item.quantity, item.minQuantity)
  const blockedOrders = deliveries.filter(
    (d) => d.stage === 'falta_insumo' && d.blockedSku === item.sku
  )
  const itemMovements = stockMovements.filter((m) => m.itemId === item.id)

  const ratioPct =
    item.minQuantity > 0
      ? Math.min(100, Math.round((item.quantity / item.minQuantity) * 100))
      : 100

  const tabOptions: readonly SegmentedOption<DetailTab>[] = [
    { value: 'resumo', label: 'Resumo & Movimentar' },
    { value: 'historico', label: `Histórico (${itemMovements.length})` },
  ]

  const moveOptions: readonly SegmentedOption<StockMovementType>[] = [
    { value: 'entrada', label: 'Entrada (+)' },
    { value: 'saida', label: 'Saída (-)' },
    { value: 'ajuste', label: 'Ajuste (=)' },
  ]

  const parsedAmount = Number(amount)
  const isValidAmount =
    moveType === 'ajuste' ? parsedAmount >= 0 && amount !== '' : parsedAmount > 0

  const handleSubmitMovement = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValidAmount) return
    registerStockMovement(item.id, moveType, parsedAmount, reason)
    setReason('')
  }

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl'>
        <DialogHeader className='gap-3 border-b border-border px-5 pt-5 pb-4'>
          <div className='space-y-1 pr-7'>
            <div className='flex flex-wrap items-center gap-2'>
              <DialogTitle className='font-jakarta text-base font-bold'>
                {item.name}
              </DialogTitle>
              <StatusBadge status={status} />
              {category && (
                <Badge variant={category.colorVariant}>{category.name}</Badge>
              )}
            </div>
            <DialogDescription className='font-mono text-xs'>
              {item.sku} · Atualizado em {item.updatedAt}
            </DialogDescription>
          </div>

          <SegmentedControl
            ariaLabel='Seções do insumo'
            options={tabOptions}
            value={tab}
            onValueChange={setTab}
            className='w-fit'
          />
        </DialogHeader>

        <div className='flex-1 space-y-4 overflow-y-auto p-5'>
          {tab === 'resumo' && (
            <>
              <div className='grid gap-3 sm:grid-cols-2'>
                <div className='space-y-2 rounded-md border border-border p-3.5 text-xs'>
                  <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                    Nível de Estoque
                  </div>
                  <div className='flex items-baseline justify-between font-mono'>
                    <span className='text-lg font-bold text-foreground'>
                      {item.quantity} {item.unit}
                    </span>
                    <span className='text-muted-foreground'>
                      Mín: {item.minQuantity} {item.unit}
                    </span>
                  </div>
                  <div className='h-2 w-full overflow-hidden rounded-full bg-muted'>
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        status === 'sem_estoque' && 'bg-danger',
                        status === 'estoque_baixo' && 'bg-warning',
                        status === 'estoque_ok' && 'bg-success'
                      )}
                      style={{ width: `${ratioPct}%` }}
                    />
                  </div>
                  {item.unitCostCents != null && (
                    <div className='flex items-center justify-between pt-1'>
                      <span className='text-muted-foreground'>
                        Custo unitário
                      </span>
                      <span className='font-mono font-semibold tabular-nums'>
                        {formatCurrencyCents(item.unitCostCents)}
                      </span>
                    </div>
                  )}
                </div>

                <div className='space-y-2 rounded-md border border-border p-3.5 text-xs'>
                  <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                    Fornecedor &amp; Uso
                  </div>
                  <dl className='space-y-1.5'>
                    <div className='flex items-center justify-between gap-2'>
                      <dt className='text-muted-foreground'>Fornecedor</dt>
                      <dd className='font-medium text-foreground'>
                        {supplier ? supplier.name : 'Sem fornecedor'}
                      </dd>
                    </div>
                    {supplier && (
                      <>
                        <div className='flex items-center justify-between gap-2'>
                          <dt className='text-muted-foreground'>Contato</dt>
                          <dd>{supplier.contact}</dd>
                        </div>
                        <div className='flex items-center justify-between gap-2'>
                          <dt className='text-muted-foreground'>Prazo médio</dt>
                          <dd className='font-mono'>
                            {supplier.leadTimeDays} dia(s)
                          </dd>
                        </div>
                      </>
                    )}
                    <div className='flex items-center justify-between gap-2'>
                      <dt className='text-muted-foreground'>Planos</dt>
                      <dd>
                        {item.usedInPlans.length > 0
                          ? item.usedInPlans.join(', ')
                          : '—'}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {blockedOrders.length > 0 && (
                <div className='space-y-2 rounded-md border border-danger-border bg-danger-soft/40 p-3.5 text-xs'>
                  <div className='font-semibold text-danger-foreground'>
                    {blockedOrders.length} pedido(s) aguardando este insumo
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    {blockedOrders.map((del) => (
                      <button
                        key={del.id}
                        type='button'
                        onClick={() => {
                          onClose()
                          onOpenOrder(del.orderCode)
                        }}
                        className='inline-flex items-center gap-1 rounded border border-danger-border bg-background px-2.5 py-1 font-mono text-[11px] font-semibold text-foreground hover:bg-muted'
                      >
                        {del.orderCode} · {del.subscriberName}
                        <ChevronRight className='size-3' aria-hidden='true' />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form
                onSubmit={handleSubmitMovement}
                className='space-y-3 rounded-md border border-border p-3.5 text-xs'
              >
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                    Registrar Movimentação
                  </div>
                  <SegmentedControl
                    ariaLabel='Tipo de movimentação'
                    options={moveOptions}
                    value={moveType}
                    onValueChange={(next) => {
                      setMoveType(next)
                      setAmount(next === 'ajuste' ? String(item.quantity) : '50')
                    }}
                  />
                </div>

                {moveType === 'entrada' && (
                  <div className='flex flex-wrap gap-2'>
                    {[25, 50, 100].map((preset) => (
                      <Button
                        key={preset}
                        type='button'
                        variant='outline'
                        size='sm'
                        onClick={() => setAmount(String(preset))}
                      >
                        +{preset} {item.unit}
                      </Button>
                    ))}
                  </div>
                )}

                <div className='grid gap-2.5 sm:grid-cols-[150px_1fr]'>
                  <div className='space-y-1'>
                    <Label htmlFor='move-amount' className='text-[11px]'>
                      {moveType === 'ajuste'
                        ? `Novo saldo (${item.unit})`
                        : `Quantidade (${item.unit})`}
                    </Label>
                    <Input
                      id='move-amount'
                      type='number'
                      min={moveType === 'ajuste' ? 0 : 1}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className='h-8 text-xs'
                    />
                  </div>
                  <div className='space-y-1'>
                    <Label htmlFor='move-reason' className='text-[11px]'>
                      Motivo / Observação
                    </Label>
                    <Input
                      id='move-reason'
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={
                        moveType === 'entrada'
                          ? 'Ex.: Compra NF-4510'
                          : moveType === 'saida'
                            ? 'Ex.: Avaria ou amostra'
                            : 'Ex.: Contagem física mensal'
                      }
                      className='h-8 text-xs'
                    />
                  </div>
                </div>

                <Button type='submit' size='sm' disabled={!isValidAmount}>
                  Confirmar movimentação
                </Button>
              </form>
            </>
          )}

          {tab === 'historico' && (
            <div className='space-y-2'>
              {itemMovements.length === 0 ? (
                <div className='rounded-md border border-dashed border-border py-8 text-center text-xs text-muted-foreground'>
                  Nenhuma movimentação registrada para este insumo.
                </div>
              ) : (
                itemMovements.map((mov) => {
                  const Icon =
                    mov.type === 'entrada'
                      ? ArrowUpCircle
                      : mov.type === 'saida'
                        ? ArrowDownCircle
                        : SlidersHorizontal
                  return (
                    <div
                      key={mov.id}
                      className='flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3.5 py-2.5 text-xs'
                    >
                      <div className='flex items-start gap-2.5'>
                        <Icon
                          aria-hidden='true'
                          className={cn(
                            'mt-0.5 size-4 shrink-0',
                            mov.type === 'entrada' && 'text-success-foreground',
                            mov.type === 'saida' && 'text-danger-foreground',
                            mov.type === 'ajuste' && 'text-info-foreground'
                          )}
                        />
                        <div>
                          <div className='font-medium text-foreground'>
                            {MOVEMENT_LABELS[mov.type]} · {mov.reason}
                          </div>
                          <div className='font-mono text-[11px] text-muted-foreground'>
                            {mov.dateTime}
                          </div>
                        </div>
                      </div>
                      <div className='text-right font-mono tabular-nums'>
                        <div
                          className={cn(
                            'font-semibold',
                            mov.delta > 0 && 'text-success-foreground',
                            mov.delta < 0 && 'text-danger-foreground'
                          )}
                        >
                          {mov.delta > 0 ? `+${mov.delta}` : mov.delta}{' '}
                          {item.unit}
                        </div>
                        <div className='text-[11px] text-muted-foreground'>
                          Saldo: {mov.nextQty}
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}
        </div>

        <DialogFooter className='border-t border-border px-5 py-3.5 sm:justify-end'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={onClose}
          >
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
