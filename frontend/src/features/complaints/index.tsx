import { useMemo, useState } from 'react'
import { Download, ImageIcon, MessageSquareWarning, Search, X } from 'lucide-react'
import { toast } from 'sonner'
import {
  PageHeader,
  SegmentedControl,
  StatusBadge,
  type SegmentedOption,
} from '@/components/subflow'
import { Badge } from '@/components/ui/badge'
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
import { ComplaintDetailModal } from './components/complaint-detail-modal'
import {
  COMPLAINT_PRIORITY_LABELS,
  COMPLAINT_REASON_LABELS,
  buildComplaintsCsv,
  type ComplaintPriority,
  type ComplaintReason,
  type ComplaintStatus,
} from './data/mock-complaints'

type StatusFilter = 'todas' | ComplaintStatus
type ReasonFilter = 'all' | ComplaintReason
type PriorityFilter = 'all' | ComplaintPriority

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50] as const

const PRIORITY_VARIANTS = {
  alta: 'danger',
  media: 'warning',
  baixa: 'neutral',
} as const

export function Complaints() {
  const complaints = useCrmDataStore((s) => s.complaints)
  const subscribers = useCrmDataStore((s) => s.subscribers)

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todas')
  const [reasonFilter, setReasonFilter] = useState<ReasonFilter>('all')
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(10)

  const [detailId, setDetailId] = useState<string | null>(null)
  const [recordTarget, setRecordTarget] = useState<RecordModalTarget | null>(
    null
  )

  const counts = useMemo(() => {
    let aberto = 0
    let emAnalise = 0
    let aguardando = 0
    let resolvido = 0
    let recusado = 0
    for (const c of complaints) {
      if (c.status === 'aberto') aberto++
      else if (c.status === 'em_analise') emAnalise++
      else if (c.status === 'aguardando_cliente') aguardando++
      else if (c.status === 'resolvido') resolvido++
      else recusado++
    }
    return {
      todas: complaints.length,
      aberto,
      emAnalise,
      aguardando,
      resolvido,
      recusado,
    }
  }, [complaints])

  const statusOptions: readonly SegmentedOption<StatusFilter>[] = [
    { value: 'todas', label: `Todas (${counts.todas})` },
    { value: 'aberto', label: `Em aberto (${counts.aberto})` },
    { value: 'em_analise', label: `Em análise (${counts.emAnalise})` },
    {
      value: 'aguardando_cliente',
      label: `Aguardando (${counts.aguardando})`,
    },
    { value: 'resolvido', label: `Resolvidas (${counts.resolvido})` },
    { value: 'recusado', label: `Recusadas (${counts.recusado})` },
  ]

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return complaints.filter((c) => {
      if (statusFilter !== 'todas' && c.status !== statusFilter) return false
      if (reasonFilter !== 'all' && c.reason !== reasonFilter) return false
      if (priorityFilter !== 'all' && c.priority !== priorityFilter) {
        return false
      }
      if (q) {
        const hay =
          `${c.protocol} ${c.subscriberName} ${c.cityUf} ${c.orderCode ?? ''} ${c.description}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [complaints, statusFilter, reasonFilter, priorityFilter, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const hasActiveFilters =
    statusFilter !== 'todas' ||
    reasonFilter !== 'all' ||
    priorityFilter !== 'all' ||
    searchQuery.trim() !== ''

  const clearFilters = () => {
    setStatusFilter('todas')
    setReasonFilter('all')
    setPriorityFilter('all')
    setSearchQuery('')
    setPage(1)
  }

  const handleExportCsv = () => {
    if (filtered.length === 0) return
    const csv = buildComplaintsCsv(filtered)
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `subflow-reclamacoes-${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success(`${filtered.length} reclamação(ões) exportada(s) em CSV.`)
  }

  const startIndex =
    filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endIndex = Math.min(currentPage * pageSize, filtered.length)

  return (
    <div className='space-y-4'>
      <PageHeader
        title='Reclamações'
        description='Reclamações enviadas pelos clientes sobre entregas, produtos e cobranças.'
        actions={
          <div className='flex flex-wrap items-center gap-2'>
            {counts.aberto > 0 && (
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => {
                  setStatusFilter('aberto')
                  setPage(1)
                }}
                className='border-danger-border bg-danger-soft text-danger-foreground hover:bg-danger-soft/80 hover:text-danger-foreground'
              >
                <span
                  aria-hidden='true'
                  className='size-1.5 rounded-full bg-current'
                />
                {counts.aberto} em aberto
              </Button>
            )}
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
          </div>
        }
      />

      {/* Barra de filtros combináveis */}
      <div className='flex flex-col gap-3'>
        <div className='flex flex-wrap items-center justify-between gap-2.5'>
          <SegmentedControl
            ariaLabel='Filtrar por status da reclamação'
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

        <div className='grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1fr_200px_170px]'>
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
              placeholder='Buscar por protocolo, cliente, pedido ou relato'
              aria-label='Buscar reclamações'
              className='h-8 pl-8 text-xs'
            />
          </div>

          <Select
            value={reasonFilter}
            onValueChange={(v) => {
              setReasonFilter(v as ReasonFilter)
              setPage(1)
            }}
          >
            <SelectTrigger
              aria-label='Filtrar por motivo'
              className='h-8 w-full text-xs'
            >
              <SelectValue placeholder='Todos os motivos' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Todos os motivos</SelectItem>
              <SelectItem value='atraso'>Atraso na entrega</SelectItem>
              <SelectItem value='avaria'>Produto avariado</SelectItem>
              <SelectItem value='item_incorreto'>Item incorreto</SelectItem>
              <SelectItem value='cobranca'>Cobrança / Fatura</SelectItem>
              <SelectItem value='outro'>Outro</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={priorityFilter}
            onValueChange={(v) => {
              setPriorityFilter(v as PriorityFilter)
              setPage(1)
            }}
          >
            <SelectTrigger
              aria-label='Filtrar por prioridade'
              className='h-8 w-full text-xs'
            >
              <SelectValue placeholder='Todas prioridades' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Todas prioridades</SelectItem>
              <SelectItem value='alta'>Alta</SelectItem>
              <SelectItem value='media'>Média</SelectItem>
              <SelectItem value='baixa'>Baixa</SelectItem>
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
                Nenhuma reclamação encontrada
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
                  <TableHead className='px-4'>Protocolo</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Pedido</TableHead>
                  <TableHead>Relato do cliente</TableHead>
                  <TableHead>Prioridade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className='px-4 text-right'>Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((c) => {
                  const sub = subscribers.find(
                    (s) => s.maskedName === c.subscriberName
                  )
                  const photoCount = c.photos?.length ?? 0
                  return (
                    <TableRow key={c.id}>
                      <TableCell className='px-4'>
                        <div className='font-mono text-xs font-semibold text-foreground'>
                          {c.protocol}
                        </div>
                        <div className='text-[11px] text-muted-foreground'>
                          {c.createdAt}
                        </div>
                      </TableCell>
                      <TableCell>
                        {sub ? (
                          <button
                            type='button'
                            onClick={() =>
                              setRecordTarget({
                                kind: 'subscriber',
                                subscriberId: sub.id,
                                tab: 'resumo',
                              })
                            }
                            className='rounded-xs font-medium text-primary underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
                          >
                            {c.subscriberName}
                          </button>
                        ) : (
                          <div className='font-medium text-foreground'>
                            {c.subscriberName}
                          </div>
                        )}
                        <div className='text-[11px] text-muted-foreground'>
                          {c.cityUf}
                        </div>
                      </TableCell>
                      <TableCell>
                        {c.orderCode ? (
                          <button
                            type='button'
                            onClick={() =>
                              setRecordTarget({
                                kind: 'order',
                                orderCode: c.orderCode!,
                                tab: 'resumo',
                              })
                            }
                            className='rounded-xs font-mono text-xs font-semibold text-primary underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
                          >
                            {c.orderCode}
                          </button>
                        ) : (
                          <span className='text-xs text-muted-foreground'>
                            —
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className='flex items-center gap-2 text-xs font-medium'>
                          <span>{COMPLAINT_REASON_LABELS[c.reason]}</span>
                          {photoCount > 0 && (
                            <span className='inline-flex items-center gap-1 text-[11px] font-normal text-muted-foreground'>
                              · <ImageIcon className='size-3' aria-hidden='true' />
                              {photoCount} {photoCount === 1 ? 'foto' : 'fotos'}
                            </span>
                          )}
                        </div>
                        <div
                          title={c.description}
                          className='max-w-[260px] truncate text-[11px] text-muted-foreground'
                        >
                          {c.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={PRIORITY_VARIANTS[c.priority]}>
                          {COMPLAINT_PRIORITY_LABELS[c.priority]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={c.status} />
                      </TableCell>
                      <TableCell className='px-4 text-right'>
                        {c.status === 'aberto' ? (
                          <Button
                            type='button'
                            size='sm'
                            onClick={() => setDetailId(c.id)}
                          >
                            <MessageSquareWarning
                              className='size-3.5'
                              aria-hidden='true'
                            />
                            Atender
                          </Button>
                        ) : (
                          <Button
                            type='button'
                            variant='outline'
                            size='sm'
                            onClick={() => setDetailId(c.id)}
                          >
                            Detalhes
                          </Button>
                        )}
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
                reclamação(ões)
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

      <ComplaintDetailModal
        complaintId={detailId}
        onClose={() => setDetailId(null)}
        onOpenSubscriber={(subscriberId) =>
          setRecordTarget({
            kind: 'subscriber',
            subscriberId,
            tab: 'resumo',
          })
        }
        onOpenOrder={(orderCode) =>
          setRecordTarget({ kind: 'order', orderCode, tab: 'resumo' })
        }
      />

      <SubFlowRecordModal
        target={recordTarget}
        onClose={() => setRecordTarget(null)}
      />
    </div>
  )
}
