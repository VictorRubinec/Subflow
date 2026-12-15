import { useMemo, useState } from 'react'
import { Download, Printer, Search, Star, Tag, X } from 'lucide-react'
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
import {
  TIER_LABELS,
  type SubscriberTier,
} from '@/features/subscribers/data/mock-subscribers'
import { useCrmDataStore } from '@/stores/crm-data-store'
import { buildDeliveriesCsv } from './data/mock-deliveries'
import { printShippingLabel10x15 } from './lib/print-shipping-label'

type StageFilter = 'todas' | 'preparo' | 'atencao' | 'em_transito' | 'entregue'
type CycleFilter = 'all' | 'Ciclo 12/2026' | 'Ciclo 11/2026'
type TierFilter = 'all' | SubscriberTier

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50] as const

export function Deliveries() {
  const deliveries = useCrmDataStore((s) => s.deliveries)
  const reviews = useCrmDataStore((s) => s.reviews)
  const generateLabel = useCrmDataStore((s) => s.generateLabel)
  const generateLabelsBatch = useCrmDataStore((s) => s.generateLabelsBatch)

  const [stageFilter, setStageFilter] = useState<StageFilter>('todas')
  const [searchQuery, setSearchQuery] = useState('')
  const [cycleFilter, setCycleFilter] = useState<CycleFilter>('all')
  const [tierFilter, setTierFilter] = useState<TierFilter>('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(10)
  const [modalTarget, setModalTarget] = useState<RecordModalTarget | null>(null)

  const counts = useMemo(() => {
    let preparo = 0
    let confeccaoCount = 0
    let atencao = 0
    let emTransito = 0
    let entregue = 0
    for (const d of deliveries) {
      if (
        d.stage === 'pedido_feito' ||
        d.stage === 'confeccao' ||
        d.stage === 'etiqueta'
      ) {
        preparo++
      }
      if (d.stage === 'confeccao') {
        confeccaoCount++
      }
      if (d.stage === 'falta_insumo') {
        atencao++
      } else if (d.stage === 'em_transito') {
        emTransito++
      } else if (d.stage === 'entregue') {
        entregue++
      }
    }
    return {
      todas: deliveries.length,
      preparo,
      confeccaoCount,
      atencao,
      emTransito,
      entregue,
    }
  }, [deliveries])

  const stageOptions: readonly SegmentedOption<StageFilter>[] = [
    { value: 'todas', label: `Todas (${counts.todas})` },
    { value: 'preparo', label: `Em preparo (${counts.preparo})` },
    { value: 'atencao', label: `Atenção (${counts.atencao})` },
    { value: 'em_transito', label: `Em trânsito (${counts.emTransito})` },
    { value: 'entregue', label: `Entregues (${counts.entregue})` },
  ]

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return deliveries.filter((del) => {
      if (
        stageFilter === 'preparo' &&
        del.stage !== 'pedido_feito' &&
        del.stage !== 'confeccao' &&
        del.stage !== 'etiqueta'
      ) {
        return false
      }
      if (stageFilter === 'atencao' && del.stage !== 'falta_insumo') {
        return false
      }
      if (stageFilter === 'em_transito' && del.stage !== 'em_transito') {
        return false
      }
      if (stageFilter === 'entregue' && del.stage !== 'entregue') {
        return false
      }

      if (cycleFilter !== 'all' && del.cycle !== cycleFilter) return false
      if (tierFilter !== 'all' && del.tier !== tierFilter) return false

      if (q) {
        const hay =
          `${del.orderCode} ${del.subscriberName} ${del.cityUf} ${del.trackingCode ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [deliveries, stageFilter, cycleFilter, tierFilter, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const hasActiveFilters =
    stageFilter !== 'todas' ||
    cycleFilter !== 'all' ||
    tierFilter !== 'all' ||
    searchQuery.trim() !== ''

  const clearFilters = () => {
    setStageFilter('todas')
    setCycleFilter('all')
    setTierFilter('all')
    setSearchQuery('')
    setPage(1)
  }

  const handleExportCsv = () => {
    if (filtered.length === 0) return
    const csv = buildDeliveriesCsv(filtered)
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `subflow-entregas-${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success(`${filtered.length} entrega(s) exportada(s) em CSV.`)
  }

  const startIndex =
    filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endIndex = Math.min(currentPage * pageSize, filtered.length)

  return (
    <div className='space-y-4'>
      <PageHeader
        title='Entregas'
        description='Acompanhamento dos pedidos por estágio de produção, envio e rastreio.'
        actions={
          <div className='flex flex-wrap items-center gap-2'>
            {counts.confeccaoCount > 0 && (
              <Button
                type='button'
                size='sm'
                onClick={generateLabelsBatch}
              >
                <Tag className='size-3.5' aria-hidden='true' />
                Gerar etiquetas ({counts.confeccaoCount})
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

      {/* Barra de filtros compacta */}
      <div className='flex flex-col gap-3'>
        <div className='flex flex-wrap items-center justify-between gap-2.5'>
          <SegmentedControl
            ariaLabel='Filtrar por estágio da entrega'
            options={stageOptions}
            value={stageFilter}
            onValueChange={(next) => {
              setStageFilter(next)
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

        <div className='grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1fr_180px_200px]'>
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
              placeholder='Buscar por pedido, assinante, Cidade/UF ou rastreio'
              aria-label='Buscar entregas'
              className='h-8 pl-8 text-xs'
            />
          </div>

          <Select
            value={cycleFilter}
            onValueChange={(v) => {
              setCycleFilter(v as CycleFilter)
              setPage(1)
            }}
          >
            <SelectTrigger
              aria-label='Filtrar por ciclo'
              className='h-8 w-full text-xs'
            >
              <SelectValue placeholder='Todos os ciclos' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Todos os ciclos</SelectItem>
              <SelectItem value='Ciclo 12/2026'>Ciclo 12/2026</SelectItem>
              <SelectItem value='Ciclo 11/2026'>Ciclo 11/2026</SelectItem>
            </SelectContent>
          </Select>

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
        </div>
      </div>

      {/* Tabela principal */}
      <Card className='gap-0 py-0'>
        <CardContent className='p-0'>
          {paginated.length === 0 ? (
            <div className='flex flex-col items-center gap-2 px-4 py-12 text-center'>
              <p className='font-jakarta text-sm font-bold'>
                Nenhuma entrega encontrada
              </p>
              <p className='max-w-md text-xs text-muted-foreground'>
                Nenhum pedido corresponde aos filtros aplicados no momento.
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
                  <TableHead className='px-4'>Pedido</TableHead>
                  <TableHead>Assinante</TableHead>
                  <TableHead>Plano</TableHead>
                  <TableHead>Estágio</TableHead>
                  <TableHead>Rastreio</TableHead>
                  <TableHead>Previsão / Entrega</TableHead>
                  <TableHead className='px-4 text-right'>Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((del) => {
                  const review = reviews.find(
                    (r) => r.orderCode === del.orderCode
                  )
                  const openOrder = () =>
                    setModalTarget({
                      kind: 'order',
                      orderCode: del.orderCode,
                      tab: 'resumo',
                    })
                  return (
                    <TableRow
                      key={del.id}
                      onClick={openOrder}
                      className='cursor-pointer'
                    >
                      <TableCell className='px-4'>
                        <div className='font-mono text-xs font-semibold text-foreground'>
                          {del.orderCode}
                        </div>
                        <div className='text-[11px] text-muted-foreground'>
                          {del.cycle}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='font-medium text-foreground'>
                          {del.subscriberName}
                        </div>
                        <div className='text-[11px] text-muted-foreground'>
                          {del.cityUf}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='text-xs font-medium'>
                          {TIER_LABELS[del.tier]}
                        </div>
                        <div
                          title={del.itemsSummary}
                          className='max-w-[200px] truncate text-[11px] text-muted-foreground'
                        >
                          {del.itemsSummary}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={del.stage} />
                      </TableCell>
                      <TableCell>
                        {del.trackingCode ? (
                          <div>
                            <div className='font-mono text-[11px] text-foreground'>
                              {del.trackingCode}
                            </div>
                            <div className='text-[11px] text-muted-foreground'>
                              {del.carrier}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div className='text-xs text-muted-foreground'>
                              Aguardando emissão
                            </div>
                            <div className='text-[11px] text-muted-foreground'>
                              {del.carrier}
                            </div>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className='text-xs text-muted-foreground'>
                        <div>{del.estimatedOrDeliveredAt}</div>
                        {del.stage === 'entregue' &&
                          (review ? (
                            <div className='mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]'>
                              <span className='inline-flex items-center gap-1 font-medium text-foreground'>
                                <Star
                                  aria-hidden='true'
                                  className='size-3 fill-warning text-warning'
                                />
                                Avaliado · {review.rating},0
                              </span>
                              {!review.partnerReply && (
                                <span className='font-medium text-warning-foreground'>
                                  · Sem resposta
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className='mt-0.5 text-[11px] text-muted-foreground'>
                              Sem avaliação
                            </div>
                          ))}
                      </TableCell>
                      <TableCell className='px-4 text-right'>
                        <div className='inline-flex items-center justify-end gap-2'>
                          {del.stage === 'confeccao' && (
                            <Button
                              type='button'
                              variant='outline'
                              size='sm'
                              onClick={(e) => {
                                e.stopPropagation()
                                generateLabel(del.id)
                              }}
                              className='border-brand-border bg-brand-soft text-brand-text hover:bg-brand-soft/80 hover:text-brand-text'
                            >
                              <Tag className='size-3.5' aria-hidden='true' />
                              Gerar etiqueta
                            </Button>
                          )}
                          {del.stage === 'etiqueta' && del.trackingCode && (
                            <Button
                              type='button'
                              variant='outline'
                              size='sm'
                              onClick={(e) => {
                                e.stopPropagation()
                                printShippingLabel10x15(del)
                              }}
                            >
                              <Printer
                                className='size-3.5'
                                aria-hidden='true'
                              />
                              Imprimir 10×15
                            </Button>
                          )}
                          <Button
                            type='button'
                            variant='outline'
                            size='sm'
                            onClick={(e) => {
                              e.stopPropagation()
                              openOrder()
                            }}
                          >
                            Detalhes
                          </Button>
                        </div>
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
                entrega(s)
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
