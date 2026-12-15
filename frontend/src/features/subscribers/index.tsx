import { useMemo, useState } from 'react'
import { Download, Search, X } from 'lucide-react'
import { toast } from 'sonner'
import {
  PageHeader,
  SegmentedControl,
  StatusBadge,
  type SegmentedOption,
} from '@/components/subflow'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  SubFlowRecordModal,
  type RecordModalTarget,
} from '@/features/record-modal'
import { useCrmDataStore } from '@/stores/crm-data-store'
import {
  PAYMENT_METHOD_LABELS,
  TIER_LABELS,
  buildSubscribersCsv,
  formatCurrencyCents,
  type PaymentMethod,
  type SubscriberTier,
} from './data/mock-subscribers'

type StatusFilter = 'todos' | 'ativo' | 'atencao' | 'pausado' | 'cancelado'
type TierFilter = 'all' | SubscriberTier
type PaymentFilter = 'all' | PaymentMethod

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50] as const

export function Subscribers() {
  const subscribers = useCrmDataStore((s) => s.subscribers)
  const deliveries = useCrmDataStore((s) => s.deliveries)

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos')
  const [searchQuery, setSearchQuery] = useState('')
  const [tierFilter, setTierFilter] = useState<TierFilter>('all')
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(10)
  const [modalTarget, setModalTarget] = useState<RecordModalTarget | null>(null)

  const counts = useMemo(() => {
    let ativo = 0
    let atencao = 0
    let pausado = 0
    let cancelado = 0
    for (const s of subscribers) {
      if (s.status === 'ativo') ativo++
      else if (s.status === 'retentativa' || s.status === 'falta_insumo')
        atencao++
      else if (s.status === 'pausado') pausado++
      else if (s.status === 'cancelado') cancelado++
    }
    return {
      todos: subscribers.length,
      ativo,
      atencao,
      pausado,
      cancelado,
    }
  }, [subscribers])

  const statusOptions: readonly SegmentedOption<StatusFilter>[] = [
    { value: 'todos', label: `Todos (${counts.todos})` },
    { value: 'ativo', label: `Ativos (${counts.ativo})` },
    { value: 'atencao', label: `Atenção (${counts.atencao})` },
    { value: 'pausado', label: `Pausados (${counts.pausado})` },
    { value: 'cancelado', label: `Cancelados (${counts.cancelado})` },
  ]

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return subscribers.filter((sub) => {
      if (statusFilter === 'ativo' && sub.status !== 'ativo') return false
      if (
        statusFilter === 'atencao' &&
        sub.status !== 'retentativa' &&
        sub.status !== 'falta_insumo'
      ) {
        return false
      }
      if (statusFilter === 'pausado' && sub.status !== 'pausado') return false
      if (statusFilter === 'cancelado' && sub.status !== 'cancelado')
        return false

      if (tierFilter !== 'all' && sub.tier !== tierFilter) return false
      if (paymentFilter !== 'all' && sub.paymentMethod !== paymentFilter)
        return false

      if (q) {
        const hay =
          `${sub.maskedName} ${sub.cityUf} ${sub.planName}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [subscribers, statusFilter, tierFilter, paymentFilter, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const hasActiveFilters =
    statusFilter !== 'todos' ||
    tierFilter !== 'all' ||
    paymentFilter !== 'all' ||
    searchQuery.trim() !== ''

  const clearFilters = () => {
    setStatusFilter('todos')
    setTierFilter('all')
    setPaymentFilter('all')
    setSearchQuery('')
    setPage(1)
  }

  const handleExportCsv = () => {
    if (filtered.length === 0) return
    const csv = buildSubscribersCsv(filtered)
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `subflow-assinantes-${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success(`${filtered.length} assinante(s) exportado(s) em CSV.`)
  }

  const hasDeliveryForOrder = (orderCode: string) =>
    deliveries.some((d) => d.orderCode === orderCode)

  const startIndex =
    filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endIndex = Math.min(currentPage * pageSize, filtered.length)

  return (
    <div className='space-y-4'>
      <PageHeader
        title='Assinantes'
        description='Base de assinantes do clube.'
        actions={
          <Button
            type='button'
            variant='outline'
            size='sm'
            disabled={filtered.length === 0}
            onClick={handleExportCsv}
          >
            <Download className='size-3.5' aria-hidden='true' />
            Exportar CSV
          </Button>
        }
      />

      {/* Barra de filtros compacta */}
      <div className='flex flex-col gap-3'>
        <div className='flex flex-wrap items-center justify-between gap-2.5'>
          <SegmentedControl
            ariaLabel='Filtrar por status da assinatura'
            options={statusOptions}
            value={statusFilter}
            onValueChange={(next) => {
              setStatusFilter(next)
              setPage(1)
            }}
            className='max-w-full overflow-x-auto'
          />

          {hasActiveFilters && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={clearFilters}
            >
              <X className='size-3.5' aria-hidden='true' />
              Limpar filtros
            </Button>
          )}
        </div>

        <div className='grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1fr_200px_180px]'>
          <div className='relative sm:col-span-2 lg:col-span-1'>
            <Search
              aria-hidden='true'
              className='pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground'
            />
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
              placeholder='Buscar por nome, plano ou Cidade/UF'
              aria-label='Buscar assinantes'
              className='h-8 pl-8 text-xs'
            />
          </div>

          <Select
            value={tierFilter}
            onValueChange={(v) => {
              setTierFilter(v as TierFilter)
              setPage(1)
            }}
          >
            <SelectTrigger
              aria-label='Filtrar por nível do plano'
              className='h-8 w-full text-xs'
            >
              <SelectValue placeholder='Todos os níveis' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Todos os níveis</SelectItem>
              <SelectItem value='essencial'>Nível 1 · Essencial</SelectItem>
              <SelectItem value='reserva'>Nível 2 · Reserva</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={paymentFilter}
            onValueChange={(v) => {
              setPaymentFilter(v as PaymentFilter)
              setPage(1)
            }}
          >
            <SelectTrigger
              aria-label='Filtrar por meio de pagamento'
              className='h-8 w-full text-xs'
            >
              <SelectValue placeholder='Todos os meios' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Todos os meios</SelectItem>
              <SelectItem value='cartao'>Cartão</SelectItem>
              <SelectItem value='pix'>Pix</SelectItem>
              <SelectItem value='boleto'>Boleto</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tabela principal */}
      <Card className='gap-0 py-0'>
        <CardContent className='p-0'>
          {paginated.length === 0 ? (
            <div className='flex flex-col items-center gap-2 px-4 py-12 text-center'>
              <p className='font-jakarta text-sm font-bold'>
                Nenhum assinante encontrado
              </p>
              <p className='max-w-md text-xs text-muted-foreground'>
                Nenhum registro corresponde aos filtros aplicados no momento.
              </p>
              {hasActiveFilters && (
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={clearFilters}
                  className='mt-1'
                >
                  Limpar filtros
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='px-4'>Assinante</TableHead>
                  <TableHead>Localidade</TableHead>
                  <TableHead>Plano</TableHead>
                  <TableHead>Pagamento</TableHead>
                  <TableHead>Último pedido</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className='px-4 text-right'>Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((sub) => {
                  const lastOrder = sub.orders[0]
                  const isDuplicateStatus =
                    lastOrder &&
                    lastOrder.status === sub.status &&
                    (sub.status === 'retentativa' ||
                      sub.status === 'falta_insumo')
                  const openSubscriber = () =>
                    setModalTarget({
                      kind: 'subscriber',
                      subscriberId: sub.id,
                      tab: 'resumo',
                    })
                  return (
                    <TableRow
                      key={sub.id}
                      onClick={openSubscriber}
                      className='cursor-pointer'
                    >
                      <TableCell className='px-4'>
                        <div className='font-medium text-foreground'>
                          {sub.maskedName}
                        </div>
                      </TableCell>
                      <TableCell className='text-xs text-muted-foreground'>
                        {sub.cityUf}
                      </TableCell>
                      <TableCell>
                        <div className='text-xs font-medium'>
                          {TIER_LABELS[sub.tier]}
                        </div>
                        <div className='font-mono text-[11px] text-muted-foreground tabular-nums'>
                          {formatCurrencyCents(sub.monthlyCents)}/mês
                        </div>
                      </TableCell>
                      <TableCell className='text-xs'>
                        <div>{PAYMENT_METHOD_LABELS[sub.paymentMethod]}</div>
                        <div className='font-mono text-[11px] text-muted-foreground'>
                          Dia {sub.billingDay}
                        </div>
                      </TableCell>
                      <TableCell>
                        {lastOrder ? (
                          hasDeliveryForOrder(lastOrder.code) ? (
                            <button
                              type='button'
                              title='Abrir detalhes do pedido'
                              onClick={(e) => {
                                e.stopPropagation()
                                setModalTarget({
                                  kind: 'order',
                                  orderCode: lastOrder.code,
                                  tab: 'resumo',
                                })
                              }}
                              className='inline-flex items-center gap-2 rounded px-1 py-0.5 transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
                            >
                              <span className='font-mono text-[11px] font-medium text-primary underline-offset-2 hover:underline'>
                                {lastOrder.code}
                              </span>
                              {!isDuplicateStatus && (
                                <StatusBadge status={lastOrder.status} />
                              )}
                            </button>
                          ) : (
                            <div className='flex items-center gap-2'>
                              <span className='font-mono text-[11px] text-muted-foreground'>
                                {lastOrder.code}
                              </span>
                              {!isDuplicateStatus && (
                                <StatusBadge status={lastOrder.status} />
                              )}
                            </div>
                          )
                        ) : (
                          <span className='text-xs text-muted-foreground'>
                            —
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={sub.status} />
                      </TableCell>
                      <TableCell className='px-4 text-right'>
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={(e) => {
                            e.stopPropagation()
                            openSubscriber()
                          }}
                        >
                          Detalhes
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>

        {filtered.length > 0 && (
          <div className='flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-xs text-muted-foreground'>
            <div className='flex flex-wrap items-center gap-3'>
              <span>
                Mostrando {startIndex}–{endIndex} de {filtered.length}{' '}
                assinante(s)
              </span>
              <div className='flex items-center gap-1.5'>
                <span>Exibir</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(v) => {
                    setPageSize(Number(v))
                    setPage(1)
                  }}
                >
                  <SelectTrigger
                    aria-label='Itens por página'
                    className='h-7 w-[68px] text-xs'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAGE_SIZE_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={String(opt)}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className='flex items-center gap-2'>
              <Button
                type='button'
                variant='outline'
                size='sm'
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Anterior
              </Button>
              <span className='font-mono text-[11px]'>
                {currentPage} / {totalPages}
              </span>
              <Button
                type='button'
                variant='outline'
                size='sm'
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Próxima
              </Button>
            </div>
          </div>
        )}
      </Card>

      <SubFlowRecordModal
        target={modalTarget}
        onClose={() => setModalTarget(null)}
      />
    </div>
  )
}
