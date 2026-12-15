import { useMemo, useState } from 'react'
import { ArrowUpRight, Download, Search, X } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import {
  KpiCard,
  PageHeader,
  SegmentedControl,
  StatusBadge,
  type SegmentedOption,
} from '@/components/subflow'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
import { formatCurrencyCents } from '@/features/subscribers/data/mock-subscribers'
import { cn } from '@/lib/utils'
import { useCrmDataStore } from '@/stores/crm-data-store'
import { WithdrawModal } from './components/withdraw-modal'
import {
  buildFinanceCsv,
  FINANCE_SERIES_BY_RANGE,
  FINANCE_TX_TYPE_LABELS,
  MONTHLY_CASHFLOW_6M,
  type FinanceRange,
  type FinanceSeriesPoint,
  type FinanceTxStatus,
  type FinanceTxType,
} from './data/mock-finance'

type TypeFilter = 'todos' | 'assinatura' | 'saque' | 'taxas_estornos'
type StatusFilter = 'all' | FinanceTxStatus

const RANGE_OPTIONS: readonly SegmentedOption<FinanceRange>[] = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' },
  { value: '3m', label: '3M' },
  { value: '6m', label: '6M' },
  { value: '1y', label: '1A' },
]

const PAGE_SIZE_OPTIONS = [8, 12, 20] as const

function formatBrlWhole(value: number): string {
  return `R$ ${value.toLocaleString('pt-BR')}`
}

function RevenueTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload: FinanceSeriesPoint }>
}) {
  if (!active || !payload?.length) return null
  const pt = payload[0].payload
  return (
    <div className='min-w-[190px] rounded-md border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md'>
      <div className='mb-1.5 border-b border-border pb-1 font-jakarta font-semibold'>
        {pt.label}
      </div>
      <div className='space-y-1 font-mono tabular-nums'>
        <div className='flex items-center justify-between gap-4'>
          <span className='font-sans text-[11px] text-muted-foreground'>
            Líquido
          </span>
          <strong className='text-foreground'>{formatBrlWhole(pt.net)}</strong>
        </div>
        <div className='flex items-center justify-between gap-4'>
          <span className='font-sans text-[11px] text-muted-foreground'>
            Bruto
          </span>
          <span className='text-muted-foreground'>
            {formatBrlWhole(pt.gross)}
          </span>
        </div>
        <div className='flex items-center justify-between gap-4'>
          <span className='font-sans text-[11px] text-muted-foreground'>
            Taxas
          </span>
          <span className='text-warning-foreground'>
            -{formatBrlWhole(pt.fees)}
          </span>
        </div>
      </div>
    </div>
  )
}

function CashflowTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ name: string; value: number; color: string }>
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className='min-w-[180px] rounded-md border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md'>
      <div className='mb-1.5 border-b border-border pb-1 font-jakarta font-semibold'>
        {label}/2026
      </div>
      <div className='space-y-1 font-mono tabular-nums'>
        {payload.map((entry) => (
          <div
            key={entry.name}
            className='flex items-center justify-between gap-4'
          >
            <span className='font-sans text-[11px] text-muted-foreground'>
              {entry.name}
            </span>
            <strong className='text-foreground'>
              {formatBrlWhole(entry.value)}
            </strong>
          </div>
        ))}
      </div>
    </div>
  )
}

const TYPE_BADGE_VARIANTS: Record<
  FinanceTxType,
  'success' | 'brand' | 'neutral' | 'warning'
> = {
  assinatura: 'success',
  saque: 'brand',
  taxa: 'neutral',
  estorno: 'warning',
}

export function Finance() {
  const availableBalanceCents = useCrmDataStore((s) => s.availableBalanceCents)
  const pendingBalanceCents = useCrmDataStore((s) => s.pendingBalanceCents)
  const transactions = useCrmDataStore((s) => s.financeTransactions)

  const [range, setRange] = useState<FinanceRange>('6m')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('todos')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(8)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [recordTarget, setRecordTarget] = useState<RecordModalTarget | null>(
    null
  )

  const seriesCfg = FINANCE_SERIES_BY_RANGE[range]
  const pts = seriesCfg.points
  const periodNetTotal = pts.reduce((acc, p) => acc + p.net, 0)
  const periodGrossTotal = pts.reduce((acc, p) => acc + p.gross, 0)
  const periodFeesTotal = pts.reduce((acc, p) => acc + p.fees, 0)

  const counts = useMemo(() => {
    let assinatura = 0
    let saque = 0
    let taxasEstornos = 0
    for (const tx of transactions) {
      if (tx.type === 'assinatura') assinatura++
      else if (tx.type === 'saque') saque++
      else taxasEstornos++
    }
    return {
      todos: transactions.length,
      assinatura,
      saque,
      taxasEstornos,
    }
  }, [transactions])

  const typeOptions: readonly SegmentedOption<TypeFilter>[] = [
    { value: 'todos', label: `Todas (${counts.todos})` },
    { value: 'assinatura', label: `Entradas (${counts.assinatura})` },
    { value: 'saque', label: `Saques (${counts.saque})` },
    {
      value: 'taxas_estornos',
      label: `Taxas & Estornos (${counts.taxasEstornos})`,
    },
  ]

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return transactions.filter((tx) => {
      if (typeFilter === 'assinatura' && tx.type !== 'assinatura') return false
      if (typeFilter === 'saque' && tx.type !== 'saque') return false
      if (
        typeFilter === 'taxas_estornos' &&
        tx.type !== 'taxa' &&
        tx.type !== 'estorno'
      ) {
        return false
      }
      if (statusFilter !== 'all' && tx.status !== statusFilter) return false
      if (q) {
        const hay =
          `${tx.code} ${tx.description} ${tx.method} ${tx.orderCode ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [transactions, typeFilter, statusFilter, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const hasActiveFilters =
    typeFilter !== 'todos' ||
    statusFilter !== 'all' ||
    searchQuery.trim() !== ''

  const clearFilters = () => {
    setTypeFilter('todos')
    setStatusFilter('all')
    setSearchQuery('')
    setPage(1)
  }

  const handleExportCsv = () => {
    if (filtered.length === 0) return
    const csv = buildFinanceCsv(filtered)
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `subflow-financeiro-${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success(`${filtered.length} lançamento(s) exportado(s) em CSV.`)
  }

  const startIndex =
    filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endIndex = Math.min(currentPage * pageSize, filtered.length)

  return (
    <div className='space-y-5'>
      <PageHeader
        title='Financeiro'
        description='Saldo em conta, evolução de receitas, composição de repasses e extrato.'
        actions={
          <div className='flex flex-wrap items-center gap-2'>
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
            <Button
              type='button'
              size='sm'
              onClick={() => setWithdrawOpen(true)}
            >
              <ArrowUpRight className='size-3.5' aria-hidden='true' />
              Solicitar saque
            </Button>
          </div>
        }
      />

      {/* Camada 1: Saldo e KPIs Financeiros */}
      <section
        aria-label='Resumo de saldo e receita'
        className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'
      >
        <KpiCard
          label='Saldo disponível'
          value={formatCurrencyCents(availableBalanceCents)}
          delta='Pronto para saque'
          deltaVariant='success'
          helper='Pix D+0 sem tarifa'
        />

        <KpiCard
          label='Saldo a liberar'
          value={formatCurrencyCents(pendingBalanceCents)}
          delta='Próx. repasse 18/12'
          deltaVariant='info'
          helper='Cartão em liquidação (D+14)'
        />

        <KpiCard
          label='Ganho líquido (mês)'
          value='R$ 34.890,20'
          delta='+14,2%'
          deltaVariant='brand'
          trailing={
            <svg
              viewBox='0 0 84 28'
              width='84'
              height='28'
              fill='none'
              aria-hidden='true'
            >
              <polyline
                points='2,24 16,21 30,22 44,15 58,12 72,7 82,4'
                stroke='var(--success)'
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
              <circle cx='82' cy='4' r='2.5' fill='var(--success)' />
            </svg>
          }
        />

        <KpiCard
          label='Taxas do ciclo'
          value='R$ 5.679,80'
          delta='14,0% do bruto'
          deltaVariant='neutral'
          helper='SubFlow 10% · Gateway 4%'
        />
      </section>

      {/* Camada 2: Evolução de Receita + Composição do Faturamento */}
      <section
        aria-label='Evolução de receita e composição do faturamento'
        className='grid gap-4 lg:grid-cols-[1.45fr_1fr]'
      >
        <Card>
          <CardHeader className='space-y-3'>
            <div className='flex flex-row flex-wrap items-center justify-between gap-2'>
              <CardTitle className='text-sm'>Evolução de Receita</CardTitle>
              <SegmentedControl
                ariaLabel='Período do gráfico de receita'
                options={RANGE_OPTIONS}
                value={range}
                onValueChange={setRange}
              />
            </div>
            <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-border pt-2.5'>
              <div className='flex items-baseline gap-2'>
                <span className='font-mono text-xl font-bold tracking-tight tabular-nums'>
                  {formatBrlWhole(periodNetTotal)}
                </span>
                <Badge variant='success' className='font-mono text-[11px]'>
                  {seriesCfg.deltaText}
                </Badge>
              </div>
              <div className='flex items-center gap-3 font-mono text-xs tabular-nums'>
                <span className='text-muted-foreground'>
                  Bruto {formatBrlWhole(periodGrossTotal)}
                </span>
                <span className='text-muted-foreground' aria-hidden='true'>
                  ·
                </span>
                <span className='text-warning-foreground'>
                  Taxas -{formatBrlWhole(periodFeesTotal)}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className='h-[245px]'>
            <ResponsiveContainer width='100%' height='100%'>
              <AreaChart
                data={pts}
                margin={{ top: 16, right: 14, left: 4, bottom: 0 }}
              >
                <defs>
                  <linearGradient id='finNetFade' x1='0' y1='0' x2='0' y2='1'>
                    <stop
                      offset='0%'
                      stopColor='var(--primary)'
                      stopOpacity={0.18}
                    />
                    <stop
                      offset='100%'
                      stopColor='var(--primary)'
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray='3 3'
                  vertical={true}
                  horizontal={true}
                  stroke='var(--border)'
                  strokeOpacity={0.65}
                />
                <XAxis
                  dataKey='short'
                  tickLine={false}
                  axisLine={false}
                  fontSize={11.5}
                  tick={{ fill: 'var(--muted-foreground)' }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  width={52}
                  tick={{ fill: 'var(--muted-foreground)' }}
                  tickFormatter={(v: number) =>
                    v >= 1000 ? `R$${Math.round(v / 1000)}k` : `R$${v}`
                  }
                />
                <Tooltip
                  cursor={{
                    stroke: 'var(--primary)',
                    strokeDasharray: '3 3',
                    strokeWidth: 1.25,
                  }}
                  content={<RevenueTooltip />}
                />
                <Area
                  type='monotone'
                  dataKey='gross'
                  isAnimationActive={false}
                  stroke='var(--muted-foreground)'
                  strokeWidth={1.5}
                  strokeDasharray='4 4'
                  fill='none'
                  dot={false}
                />
                <Area
                  type='monotone'
                  dataKey='net'
                  isAnimationActive={false}
                  stroke='var(--primary)'
                  strokeWidth={2.5}
                  fill='url(#finNetFade)'
                  dot={{ r: 3.5, fill: 'var(--primary)', stroke: 'var(--card)', strokeWidth: 2 }}
                  activeDot={{ r: 5.5, fill: 'var(--primary)', stroke: 'var(--card)', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className='flex flex-col'>
          <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3'>
            <div>
              <CardTitle className='text-sm'>
                Composição do Faturamento
              </CardTitle>
              <CardDescription className='text-xs'>
                Do faturamento bruto até o repasse líquido em conta.
              </CardDescription>
            </div>
            <Badge variant='success' className='font-mono'>
              86% líquido
            </Badge>
          </CardHeader>
          <CardContent className='flex flex-1 flex-col justify-between gap-4'>
            <div className='space-y-3'>
              <div className='flex items-baseline justify-between'>
                <span className='font-mono text-2xl font-semibold tabular-nums'>
                  R$ 40.570,00
                </span>
                <span className='text-xs text-muted-foreground'>
                  Faturamento bruto
                </span>
              </div>

              <div
                aria-hidden='true'
                className='flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted'
              >
                <div className='bg-primary' style={{ width: '86%' }} />
                <div className='bg-info' style={{ width: '10%' }} />
                <div className='bg-warning' style={{ width: '4%' }} />
              </div>

              <div className='divide-y divide-border/60 text-xs'>
                <div className='flex items-center justify-between py-2'>
                  <span className='flex items-center gap-2 font-medium text-foreground'>
                    <span
                      aria-hidden='true'
                      className='size-2 shrink-0 rounded-full bg-primary'
                    />
                    Líquido Parceiro (86%)
                  </span>
                  <strong className='font-mono text-brand-text tabular-nums'>
                    R$ 34.890,20
                  </strong>
                </div>
                <div className='flex items-center justify-between py-2'>
                  <span className='flex items-center gap-2 text-muted-foreground'>
                    <span
                      aria-hidden='true'
                      className='size-2 shrink-0 rounded-full bg-info'
                    />
                    Taxa SubFlow (10%)
                  </span>
                  <span className='font-mono font-semibold tabular-nums'>
                    -R$ 4.057,00
                  </span>
                </div>
                <div className='flex items-center justify-between py-2'>
                  <span className='flex items-center gap-2 text-muted-foreground'>
                    <span
                      aria-hidden='true'
                      className='size-2 shrink-0 rounded-full bg-warning'
                    />
                    Taxa Gateway MP (4%)
                  </span>
                  <span className='font-mono font-semibold tabular-nums'>
                    -R$ 1.622,80
                  </span>
                </div>
                <div className='flex items-center justify-between pt-2'>
                  <span className='text-muted-foreground'>
                    Estornos no ciclo
                  </span>
                  <span className='font-mono text-danger-foreground tabular-nums'>
                    -R$ 35,00
                  </span>
                </div>
              </div>
            </div>

            <div className='flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground'>
              <span className='flex items-center gap-1.5'>
                <span
                  aria-hidden='true'
                  className='size-1.5 rounded-full bg-success'
                />
                Mercado Pago OAuth · Ativo
              </span>
              <span className='font-mono'>D+0 Pix / D+14 Cartão</span>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Camada 3: Gráficos Secundários (Meios de Pagamento + Entradas vs. Saídas) */}
      <section
        aria-label='Meios de pagamento e fluxo mensal'
        className='grid gap-4 lg:grid-cols-2'
      >
        <Card>
          <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3'>
            <div>
              <CardTitle className='text-sm'>
                Receita por Meio de Pagamento
              </CardTitle>
              <CardDescription className='text-xs'>
                Participação no faturamento bruto do ciclo atual.
              </CardDescription>
            </div>
            <Badge variant='neutral' className='font-mono'>
              340 cobranças
            </Badge>
          </CardHeader>
          <CardContent className='flex flex-wrap items-center gap-6'>
            <svg
              viewBox='0 0 140 140'
              width='132'
              height='132'
              role='img'
              aria-label='Distribuição de receita por meio de pagamento'
            >
              <circle
                cx='70'
                cy='70'
                r='52'
                fill='none'
                stroke='var(--muted)'
                strokeWidth='18'
              />
              <circle
                cx='70'
                cy='70'
                r='52'
                fill='none'
                stroke='var(--primary)'
                strokeWidth='18'
                strokeDasharray='202.5 326.7'
                transform='rotate(-90 70 70)'
              />
              <circle
                cx='70'
                cy='70'
                r='52'
                fill='none'
                stroke='var(--success)'
                strokeWidth='18'
                strokeDasharray='91.5 326.7'
                strokeDashoffset='-202.5'
                transform='rotate(-90 70 70)'
              />
              <circle
                cx='70'
                cy='70'
                r='52'
                fill='none'
                stroke='var(--warning)'
                strokeWidth='18'
                strokeDasharray='32.7 326.7'
                strokeDashoffset='-294'
                transform='rotate(-90 70 70)'
              />
              <text
                x='70'
                y='67'
                textAnchor='middle'
                className='fill-foreground font-mono text-sm font-bold'
              >
                R$ 40,6k
              </text>
              <text
                x='70'
                y='83'
                textAnchor='middle'
                className='fill-muted-foreground text-[10px]'
              >
                bruto
              </text>
            </svg>

            <div className='min-w-[200px] flex-1 divide-y divide-border/60 text-xs'>
              <div className='flex items-center justify-between gap-2 pb-2.5'>
                <span className='flex items-center gap-2 text-muted-foreground'>
                  <span
                    aria-hidden='true'
                    className='size-2 shrink-0 rounded-full bg-primary'
                  />
                  Cartão de Crédito
                </span>
                <span className='font-mono tabular-nums'>
                  <strong className='text-foreground'>R$ 25.153,40</strong>{' '}
                  <span className='text-muted-foreground'>(62%)</span>
                </span>
              </div>
              <div className='flex items-center justify-between gap-2 py-2.5'>
                <span className='flex items-center gap-2 text-muted-foreground'>
                  <span
                    aria-hidden='true'
                    className='size-2 shrink-0 rounded-full bg-success'
                  />
                  Pix Recorrente
                </span>
                <span className='font-mono tabular-nums'>
                  <strong className='text-foreground'>R$ 11.359,60</strong>{' '}
                  <span className='text-muted-foreground'>(28%)</span>
                </span>
              </div>
              <div className='flex items-center justify-between gap-2 pt-2.5'>
                <span className='flex items-center gap-2 text-muted-foreground'>
                  <span
                    aria-hidden='true'
                    className='size-2 shrink-0 rounded-full bg-warning'
                  />
                  Boleto Bancário
                </span>
                <span className='font-mono tabular-nums'>
                  <strong className='text-foreground'>R$ 4.057,00</strong>{' '}
                  <span className='text-muted-foreground'>(10%)</span>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3'>
            <div>
              <CardTitle className='text-sm'>
                Entradas vs. Saques (6 meses)
              </CardTitle>
              <CardDescription className='text-xs'>
                Comparativo mensal de repasses líquidos e retiradas.
              </CardDescription>
            </div>
            <div className='flex items-center gap-3 text-[11px] text-muted-foreground'>
              <span className='flex items-center gap-1.5'>
                <span
                  aria-hidden='true'
                  className='size-2 rounded-full bg-primary'
                />
                Entradas
              </span>
              <span className='flex items-center gap-1.5'>
                <span
                  aria-hidden='true'
                  className='size-2 rounded-full bg-warning'
                />
                Saques
              </span>
            </div>
          </CardHeader>
          <CardContent className='h-[195px]'>
            <ResponsiveContainer width='100%' height='100%'>
              <BarChart
                data={[...MONTHLY_CASHFLOW_6M]}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray='3 3'
                  vertical={false}
                  stroke='var(--border)'
                  strokeOpacity={0.65}
                />
                <XAxis
                  dataKey='month'
                  tickLine={false}
                  axisLine={false}
                  fontSize={11.5}
                  tick={{ fill: 'var(--muted-foreground)' }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  width={48}
                  tick={{ fill: 'var(--muted-foreground)' }}
                  tickFormatter={(v: number) => `R$${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
                  content={<CashflowTooltip />}
                />
                <Bar
                  dataKey='entradas'
                  name='Entradas líquidas'
                  isAnimationActive={false}
                  fill='var(--primary)'
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
                <Bar
                  dataKey='saidas'
                  name='Saques'
                  isAnimationActive={false}
                  fill='var(--warning)'
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </section>

      {/* Camada 4: Extrato de Movimentações */}
      <section aria-label='Extrato financeiro' className='space-y-3'>
        <div className='flex flex-col gap-3'>
          <div className='flex flex-wrap items-center justify-between gap-2.5'>
            <SegmentedControl
              ariaLabel='Filtrar extrato por tipo'
              options={typeOptions}
              value={typeFilter}
              onValueChange={(next) => {
                setTypeFilter(next)
                setPage(1)
              }}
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

          <div className='grid gap-2.5 sm:grid-cols-[1fr_200px]'>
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
                placeholder='Buscar por código, descrição, pedido ou meio de pagamento'
                aria-label='Buscar lançamentos financeiros'
                className='h-8 pl-8 text-xs'
              />
            </div>

            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v as StatusFilter)
                setPage(1)
              }}
            >
              <SelectTrigger
                aria-label='Filtrar por status do lançamento'
                className='h-8 w-full text-xs'
              >
                <SelectValue placeholder='Todos os status' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>Todos os status</SelectItem>
                <SelectItem value='liquidado'>Liquidado</SelectItem>
                <SelectItem value='a_liberar'>A liberar</SelectItem>
                <SelectItem value='processando'>Processando</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card className='gap-0 py-0'>
          <CardContent className='p-0'>
            {paginated.length === 0 ? (
              <div className='flex flex-col items-center gap-2 px-4 py-12 text-center'>
                <p className='font-jakarta text-sm font-bold'>
                  Nenhum lançamento encontrado
                </p>
                <p className='max-w-md text-xs text-muted-foreground'>
                  Nenhuma movimentação corresponde aos filtros aplicados no
                  momento.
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
                    <TableHead className='px-4'>Data</TableHead>
                    <TableHead>Movimentação</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Meio</TableHead>
                    <TableHead className='text-right'>Bruto / Taxa</TableHead>
                    <TableHead className='text-right'>Líquido</TableHead>
                    <TableHead className='px-4 text-right'>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.map((tx) => {
                    const isPositive = tx.netCents >= 0
                    return (
                      <TableRow key={tx.id}>
                        <TableCell className='px-4 font-mono text-[11px] text-muted-foreground'>
                          {tx.dateTime}
                        </TableCell>
                        <TableCell>
                          <div
                            title={tx.description}
                            className='max-w-[300px] truncate text-xs font-medium text-foreground'
                          >
                            {tx.description}
                          </div>
                          <div className='mt-0.5 flex items-center gap-2 font-mono text-[11px] text-muted-foreground'>
                            <span>{tx.code}</span>
                            {tx.orderCode && (
                              <>
                                <span aria-hidden='true'>·</span>
                                <button
                                  type='button'
                                  onClick={() =>
                                    setRecordTarget({
                                      kind: 'order',
                                      orderCode: tx.orderCode!,
                                      tab: 'resumo',
                                    })
                                  }
                                  className='rounded-xs font-semibold text-primary underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
                                >
                                  {tx.orderCode}
                                </button>
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={TYPE_BADGE_VARIANTS[tx.type]}>
                            {FINANCE_TX_TYPE_LABELS[tx.type]}
                          </Badge>
                        </TableCell>
                        <TableCell className='text-xs text-muted-foreground'>
                          {tx.method}
                        </TableCell>
                        <TableCell className='text-right font-mono text-[11px] text-muted-foreground tabular-nums'>
                          <div>{formatCurrencyCents(tx.grossCents)}</div>
                          {tx.feeCents > 0 && (
                            <div>-{formatCurrencyCents(tx.feeCents)} taxa</div>
                          )}
                        </TableCell>
                        <TableCell
                          className={cn(
                            'text-right font-mono text-xs font-semibold tabular-nums',
                            isPositive
                              ? 'text-success-foreground'
                              : 'text-danger-foreground'
                          )}
                        >
                          {isPositive ? '+' : ''}
                          {formatCurrencyCents(tx.netCents)}
                        </TableCell>
                        <TableCell className='px-4 text-right'>
                          <StatusBadge status={tx.status} />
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
                  lançamento(s)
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
      </section>

      <WithdrawModal open={withdrawOpen} onOpenChange={setWithdrawOpen} />

      <SubFlowRecordModal
        target={recordTarget}
        onClose={() => setRecordTarget(null)}
      />
    </div>
  )
}
