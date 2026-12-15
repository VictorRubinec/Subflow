import { useMemo, useState } from 'react'
import {
  Download,
  ImageIcon,
  MessageSquareReply,
  Search,
  Star,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  PageHeader,
  SegmentedControl,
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
import {
  TIER_LABELS,
  type SubscriberTier,
} from '@/features/subscribers/data/mock-subscribers'
import { cn } from '@/lib/utils'
import { useCrmDataStore } from '@/stores/crm-data-store'
import { buildReviewsCsv } from './data/mock-reviews'

type ReplyFilter = 'todas' | 'sem_resposta' | 'respondidas'
type RatingFilter = 'all' | '5' | '4' | '3' | '2' | '1' | 'criticas'
type CycleFilter = 'all' | 'Ciclo 12/2026' | 'Ciclo 11/2026' | 'Ciclo 10/2026'
type TierFilter = 'all' | SubscriberTier

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50] as const

export function Reviews() {
  const reviews = useCrmDataStore((s) => s.reviews)

  const [replyFilter, setReplyFilter] = useState<ReplyFilter>('todas')
  const [onlyWithPhotos, setOnlyWithPhotos] = useState(false)
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [cycleFilter, setCycleFilter] = useState<CycleFilter>('all')
  const [tierFilter, setTierFilter] = useState<TierFilter>('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(10)
  const [modalTarget, setModalTarget] = useState<RecordModalTarget | null>(null)

  const counts = useMemo(() => {
    let pendingReply = 0
    let replied = 0
    let withPhotos = 0
    for (const rev of reviews) {
      if (rev.partnerReply) replied++
      else pendingReply++

      if (rev.photos && rev.photos.length > 0) withPhotos++
    }
    return {
      todas: reviews.length,
      pendingReply,
      replied,
      withPhotos,
    }
  }, [reviews])

  const replyOptions: readonly SegmentedOption<ReplyFilter>[] = [
    { value: 'todas', label: `Todas (${counts.todas})` },
    { value: 'sem_resposta', label: `Sem resposta (${counts.pendingReply})` },
    { value: 'respondidas', label: `Respondidas (${counts.replied})` },
  ]

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return reviews.filter((rev) => {
      if (replyFilter === 'sem_resposta' && Boolean(rev.partnerReply)) {
        return false
      }
      if (replyFilter === 'respondidas' && !rev.partnerReply) {
        return false
      }

      if (onlyWithPhotos && (!rev.photos || rev.photos.length === 0)) {
        return false
      }

      if (ratingFilter === 'criticas' && rev.rating > 3) return false
      if (
        ratingFilter !== 'all' &&
        ratingFilter !== 'criticas' &&
        rev.rating !== Number(ratingFilter)
      ) {
        return false
      }

      if (cycleFilter !== 'all' && rev.cycle !== cycleFilter) return false
      if (tierFilter !== 'all' && rev.tier !== tierFilter) return false

      if (q) {
        const hay =
          `${rev.subscriberName} ${rev.orderCode} ${rev.cityUf} ${rev.comment}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [
    reviews,
    replyFilter,
    onlyWithPhotos,
    ratingFilter,
    cycleFilter,
    tierFilter,
    searchQuery,
  ])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const hasActiveFilters =
    replyFilter !== 'todas' ||
    onlyWithPhotos ||
    ratingFilter !== 'all' ||
    cycleFilter !== 'all' ||
    tierFilter !== 'all' ||
    searchQuery.trim() !== ''

  const clearFilters = () => {
    setReplyFilter('todas')
    setOnlyWithPhotos(false)
    setRatingFilter('all')
    setCycleFilter('all')
    setTierFilter('all')
    setSearchQuery('')
    setPage(1)
  }

  const handleExportCsv = () => {
    if (filtered.length === 0) return
    const csv = buildReviewsCsv(filtered)
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `subflow-avaliacoes-${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success(`${filtered.length} avaliação(ões) exportada(s) em CSV.`)
  }

  const startIndex =
    filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endIndex = Math.min(currentPage * pageSize, filtered.length)

  return (
    <div className='space-y-4'>
      <PageHeader
        title='Avaliações'
        description='Notas e comentários enviados pelos assinantes após o recebimento dos pedidos.'
        actions={
          <div className='flex flex-wrap items-center gap-2'>
            {counts.pendingReply > 0 && (
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => {
                  setReplyFilter('sem_resposta')
                  setPage(1)
                }}
                className='border-warning-border bg-warning-soft text-warning-foreground hover:bg-warning-soft/80 hover:text-warning-foreground'
              >
                <span
                  aria-hidden='true'
                  className='size-1.5 rounded-full bg-current'
                />
                {counts.pendingReply} sem resposta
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
          <div className='flex flex-wrap items-center gap-2'>
            <SegmentedControl
              ariaLabel='Filtrar por status de resposta'
              options={replyOptions}
              value={replyFilter}
              onValueChange={(next) => {
                setReplyFilter(next)
                setPage(1)
              }}
              className='max-w-full overflow-x-auto'
            />

            <Button
              type='button'
              variant='outline'
              size='sm'
              aria-pressed={onlyWithPhotos}
              onClick={() => {
                setOnlyWithPhotos((prev) => !prev)
                setPage(1)
              }}
              className={cn(
                'h-[34px] text-xs',
                onlyWithPhotos &&
                  'border-brand-border bg-brand-soft text-brand-text hover:bg-brand-soft/80 hover:text-brand-text'
              )}
            >
              <ImageIcon className='size-3.5' aria-hidden='true' />
              Com fotos ({counts.withPhotos})
            </Button>
          </div>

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

        <div className='grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1fr_170px_165px_185px]'>
          <div className='relative'>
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
              placeholder='Buscar por assinante, pedido, Cidade/UF ou comentário'
              aria-label='Buscar avaliações'
              className='h-8 pl-8 text-xs'
            />
          </div>

          <Select
            value={ratingFilter}
            onValueChange={(v) => {
              setRatingFilter(v as RatingFilter)
              setPage(1)
            }}
          >
            <SelectTrigger
              aria-label='Filtrar por nota'
              className='h-8 w-full text-xs'
            >
              <SelectValue placeholder='Todas as notas' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Todas as notas</SelectItem>
              <SelectItem value='5'>5 estrelas</SelectItem>
              <SelectItem value='4'>4 estrelas</SelectItem>
              <SelectItem value='3'>3 estrelas</SelectItem>
              <SelectItem value='2'>2 estrelas</SelectItem>
              <SelectItem value='1'>1 estrela</SelectItem>
              <SelectItem value='criticas'>Críticas (1–3 estrelas)</SelectItem>
            </SelectContent>
          </Select>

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
              <SelectItem value='Ciclo 10/2026'>Ciclo 10/2026</SelectItem>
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
                Nenhuma avaliação encontrada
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
                  <TableHead>Pedido</TableHead>
                  <TableHead>Plano</TableHead>
                  <TableHead>Nota</TableHead>
                  <TableHead>Comentário</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead className='px-4 text-right'>Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((rev) => {
                  const photoCount = rev.photos?.length ?? 0
                  const openReviewModal = () =>
                    setModalTarget({
                      kind: 'order',
                      orderCode: rev.orderCode,
                      tab: 'avaliacao',
                    })

                  return (
                    <TableRow key={rev.id}>
                      <TableCell className='px-4'>
                        <div className='flex items-center gap-1.5 font-medium text-foreground'>
                          <span>{rev.subscriberName}</span>
                          {rev.highlighted && (
                            <Badge variant='brand'>Destaque</Badge>
                          )}
                        </div>
                        <div className='text-[11px] text-muted-foreground'>
                          {rev.cityUf}
                        </div>
                      </TableCell>
                      <TableCell>
                        <button
                          type='button'
                          title='Abrir detalhes do pedido'
                          onClick={() =>
                            setModalTarget({
                              kind: 'order',
                              orderCode: rev.orderCode,
                              tab: 'resumo',
                            })
                          }
                          className='font-mono text-xs font-semibold text-primary underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
                        >
                          {rev.orderCode}
                        </button>
                        <div className='text-[11px] text-muted-foreground'>
                          {rev.cycle}
                        </div>
                      </TableCell>
                      <TableCell className='text-xs font-medium'>
                        {TIER_LABELS[rev.tier]}
                      </TableCell>
                      <TableCell>
                        <div className='flex items-center gap-1.5'>
                          <Star
                            aria-hidden='true'
                            className='size-3.5 fill-warning text-warning'
                          />
                          <span className='font-mono text-xs font-semibold'>
                            {rev.rating},0
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div
                          title={rev.comment}
                          className='max-w-[260px] truncate text-xs text-foreground'
                        >
                          {rev.comment}
                        </div>
                        {(rev.partnerReply || photoCount > 0) && (
                          <div className='mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground'>
                            {rev.partnerReply && (
                              <span>Respondida pelo clube</span>
                            )}
                            {photoCount > 0 && (
                              <span className='inline-flex items-center gap-1 text-foreground/80'>
                                <ImageIcon
                                  className='size-3'
                                  aria-hidden='true'
                                />
                                {photoCount} {photoCount === 1 ? 'foto' : 'fotos'}
                              </span>
                            )}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className='font-mono text-xs text-muted-foreground'>
                        {rev.date}
                      </TableCell>
                      <TableCell className='px-4 text-right'>
                        {rev.partnerReply ? (
                          <Button
                            type='button'
                            variant='outline'
                            size='sm'
                            onClick={openReviewModal}
                          >
                            Detalhes
                          </Button>
                        ) : (
                          <Button
                            type='button'
                            variant='outline'
                            size='sm'
                            onClick={openReviewModal}
                            className='border-warning-border bg-warning-soft text-warning-foreground hover:bg-warning-soft/80 hover:text-warning-foreground'
                          >
                            <MessageSquareReply
                              className='size-3.5'
                              aria-hidden='true'
                            />
                            Responder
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
                avaliação(ões)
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
