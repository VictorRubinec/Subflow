import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  EntityDrawer,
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
import { OverviewWidgets } from './components/overview-widgets'

type SubsRange = 'day' | 'week' | 'month' | '3m' | '6m' | '1y'

interface SubsPoint {
  short: string
  label: string
  total: number | null
  gained: number
  lost: number
  prev: number
}

const HOURLY_EVENTS: ReadonlyArray<{ gained: number; lost: number }> = [
  { gained: 0, lost: 0 }, // 00h
  { gained: 0, lost: 0 }, // 01h
  { gained: 1, lost: 0 }, // 02h
  { gained: 0, lost: 1 }, // 03h
  { gained: 0, lost: 0 }, // 04h
  { gained: 1, lost: 0 }, // 05h
  { gained: 1, lost: 0 }, // 06h
  { gained: 0, lost: 0 }, // 07h
  { gained: 1, lost: 1 }, // 08h
  { gained: 2, lost: 0 }, // 09h
  { gained: 1, lost: 0 }, // 10h
  { gained: 0, lost: 1 }, // 11h
  { gained: 2, lost: 0 }, // 12h
  { gained: 1, lost: 0 }, // 13h
  { gained: 0, lost: 1 }, // 14h
  { gained: 1, lost: 0 }, // 15h
  { gained: 1, lost: 0 }, // 16h
  { gained: 2, lost: 1 }, // 17h
  { gained: 1, lost: 0 }, // 18h
  { gained: 1, lost: 0 }, // 19h
  { gained: 1, lost: 1 }, // 20h
  { gained: 1, lost: 0 }, // 21h
  { gained: 0, lost: 0 }, // 22h
  { gained: 1, lost: 0 }, // 23h
  { gained: 0, lost: 0 }, // 24h
]

function buildDaySeries(currentHour: number): {
  minY: number
  maxY: number
  ticks: number[]
  xTicks: string[]
  points: SubsPoint[]
} {
  const clampedHour = Math.max(0, Math.min(23, currentHour))
  const hours = Array.from({ length: 24 }, (_, i) => (clampedHour + 1 + i) % 24)
  const totals = new Array<number>(24)
  totals[23] = 340
  for (let i = 23; i > 0; i--) {
    const ev = HOURLY_EVENTS[hours[i]]
    totals[i - 1] = totals[i] - (ev.gained - ev.lost)
  }

  const todayStartIndex = 23 - clampedHour
  const points: SubsPoint[] = hours.map((h, i) => {
    const hh = String(h).padStart(2, '0')
    const short = `${hh}h`
    const ev = HOURLY_EVENTS[h]
    const total = totals[i]
    const prev = i === 0 ? total - (ev.gained - ev.lost) : totals[i - 1]
    const dayTag =
      i === 23 ? 'Agora' : i < todayStartIndex ? 'Ontem' : 'Hoje'
    return {
      short,
      label: `${short} · ${dayTag}`,
      total,
      gained: ev.gained,
      lost: ev.lost,
      prev,
    }
  })

  const xTicks = [0, 4, 8, 12, 16, 20, 23].map((idx) => points[idx].short)

  return {
    minY: 328,
    maxY: 344,
    ticks: [328, 332, 336, 340, 344],
    xTicks,
    points,
  }
}

const RANGE_OPTIONS: readonly SegmentedOption<SubsRange>[] = [
  { value: 'day', label: 'Dia' },
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' },
  { value: '3m', label: '3M' },
  { value: '6m', label: '6M' },
  { value: '1y', label: '1A' },
]

const SUBS_RANGES: Record<
  Exclude<SubsRange, 'day'>,
  { minY: number; maxY: number; ticks: number[]; points: SubsPoint[] }
> = {
  week: {
    minY: 328,
    maxY: 344,
    ticks: [328, 332, 336, 340, 344],
    points: [
      { short: 'Seg', label: 'Segunda-feira', total: 332, gained: 2, lost: 1, prev: 331 },
      { short: 'Ter', label: 'Terça-feira', total: 331, gained: 1, lost: 2, prev: 332 },
      { short: 'Qua', label: 'Quarta-feira', total: 334, gained: 3, lost: 0, prev: 331 },
      { short: 'Qui', label: 'Quinta-feira', total: 336, gained: 3, lost: 1, prev: 334 },
      { short: 'Sex', label: 'Sexta-feira', total: 335, gained: 1, lost: 2, prev: 336 },
      { short: 'Sáb', label: 'Sábado', total: 338, gained: 3, lost: 0, prev: 335 },
      { short: 'Dom', label: 'Domingo', total: 340, gained: 2, lost: 0, prev: 338 },
    ],
  },
  month: {
    minY: 315,
    maxY: 345,
    ticks: [315, 325, 335, 345],
    points: [
      { short: '11/11', label: '11 Nov · Marco 1', total: 321, gained: 4, lost: 1, prev: 318 },
      { short: '17/11', label: '17 Nov · Marco 2', total: 326, gained: 6, lost: 1, prev: 321 },
      { short: '23/11', label: '23 Nov · Marco 3', total: 324, gained: 2, lost: 4, prev: 326 },
      { short: '29/11', label: '29 Nov · Marco 4', total: 331, gained: 8, lost: 1, prev: 324 },
      { short: '05/12', label: '05 Dez · Marco 5', total: 336, gained: 6, lost: 1, prev: 331 },
      { short: '10/12', label: '10 Dez · Hoje', total: 340, gained: 5, lost: 1, prev: 336 },
    ],
  },
  '3m': {
    minY: 290,
    maxY: 350,
    ticks: [290, 310, 330, 350],
    points: [
      { short: 'Out 1ª', label: 'Outubro · Quinzena 1', total: 302, gained: 9, lost: 3, prev: 296 },
      { short: 'Out 2ª', label: 'Outubro · Quinzena 2', total: 309, gained: 10, lost: 3, prev: 302 },
      { short: 'Nov 1ª', label: 'Novembro · Quinzena 1', total: 307, gained: 5, lost: 7, prev: 309 },
      { short: 'Nov 2ª', label: 'Novembro · Quinzena 2', total: 319, gained: 14, lost: 2, prev: 307 },
      { short: 'Dez 1ª', label: 'Dezembro · Quinzena 1', total: 331, gained: 14, lost: 2, prev: 319 },
      { short: 'Dez 2ª', label: 'Dezembro · Atual', total: 340, gained: 12, lost: 3, prev: 331 },
    ],
  },
  '6m': {
    minY: 260,
    maxY: 360,
    ticks: [260, 290, 320, 360],
    points: [
      { short: 'Jul', label: 'Julho 2026', total: 278, gained: 15, lost: 5, prev: 268 },
      { short: 'Ago', label: 'Agosto 2026', total: 289, gained: 16, lost: 5, prev: 278 },
      { short: 'Set', label: 'Setembro 2026', total: 285, gained: 9, lost: 13, prev: 289 },
      { short: 'Out', label: 'Outubro 2026', total: 304, gained: 23, lost: 4, prev: 285 },
      { short: 'Nov', label: 'Novembro 2026', total: 321, gained: 21, lost: 4, prev: 304 },
      { short: 'Dez', label: 'Dezembro 2026', total: 340, gained: 24, lost: 5, prev: 321 },
    ],
  },
  '1y': {
    minY: 220,
    maxY: 360,
    ticks: [220, 260, 300, 340, 360],
    points: [
      { short: 'Jan', label: 'Janeiro 2026', total: 242, gained: 12, lost: 6, prev: 236 },
      { short: 'Fev', label: 'Fevereiro 2026', total: 251, gained: 14, lost: 5, prev: 242 },
      { short: 'Mar', label: 'Março 2026', total: 248, gained: 8, lost: 11, prev: 251 },
      { short: 'Abr', label: 'Abril 2026', total: 260, gained: 17, lost: 5, prev: 248 },
      { short: 'Mai', label: 'Maio 2026', total: 271, gained: 16, lost: 5, prev: 260 },
      { short: 'Jun', label: 'Junho 2026', total: 268, gained: 9, lost: 12, prev: 271 },
      { short: 'Jul', label: 'Julho 2026', total: 278, gained: 15, lost: 5, prev: 268 },
      { short: 'Ago', label: 'Agosto 2026', total: 289, gained: 16, lost: 5, prev: 278 },
      { short: 'Set', label: 'Setembro 2026', total: 285, gained: 9, lost: 13, prev: 289 },
      { short: 'Out', label: 'Outubro 2026', total: 304, gained: 23, lost: 4, prev: 285 },
      { short: 'Nov', label: 'Novembro 2026', total: 321, gained: 21, lost: 4, prev: 304 },
      { short: 'Dez', label: 'Dezembro 2026', total: 340, gained: 24, lost: 5, prev: 321 },
    ],
  },
}

const DELIVERY_BREAKDOWN = [
  { label: 'Entregue ao assinante', count: 214, pct: 63, colorClass: 'bg-primary' },
  { label: 'Em trânsito', count: 86, pct: 25, colorClass: 'bg-info' },
  { label: 'Em separação e etiqueta', count: 38, pct: 11, colorClass: 'bg-input' },
  { label: 'Aguardando insumo', count: 2, pct: 1, colorClass: 'bg-danger', danger: true },
] as const

function SubsChartTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: SubsPoint }>
}) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  if (d.total === null) return null
  const net = d.gained - d.lost
  const netSign = net >= 0 ? '+' : ''
  const pct = ((net / d.prev) * 100).toFixed(1).replace('.', ',')

  return (
    <div className='min-w-[210px] rounded-md border border-border bg-popover p-2.5 text-xs shadow-md'>
      <div className='mb-1.5 flex items-center justify-between gap-3 font-jakarta font-bold text-foreground'>
        <span>{d.label}</span>
        <span className='font-mono tabular-nums'>{d.total} ativos</span>
      </div>
      <div className='flex justify-between py-0.5 text-muted-foreground'>
        <span>Ganhou vs. anterior</span>
        <span className='font-mono font-semibold text-success-foreground tabular-nums'>
          +{d.gained}
        </span>
      </div>
      <div className='flex justify-between py-0.5 text-muted-foreground'>
        <span>Perdeu vs. anterior</span>
        <span className='font-mono font-semibold text-danger-foreground tabular-nums'>
          -{d.lost}
        </span>
      </div>
      <div className='mt-1 flex justify-between border-t border-border pt-1 text-muted-foreground'>
        <span>Saldo líquido</span>
        <span className='font-mono font-semibold text-brand-text tabular-nums'>
          {netSign}
          {net} ({netSign}
          {pct}%)
        </span>
      </div>
    </div>
  )
}

export function Dashboard() {
  const [range, setRange] = useState<SubsRange>('month')
  const [selectedOrderCode, setSelectedOrderCode] = useState<string | null>(
    null
  )
  const [currentHour, setCurrentHour] = useState(() => new Date().getHours())

  useEffect(() => {
    const id = window.setInterval(() => {
      setCurrentHour(new Date().getHours())
    }, 60_000)
    return () => window.clearInterval(id)
  }, [])

  const dayCfg = range === 'day' ? buildDaySeries(currentHour) : null
  const chartCfg = dayCfg ?? SUBS_RANGES[range as Exclude<SubsRange, 'day'>]
  const pts = chartCfg.points
  const filledPoints = pts.filter(
    (p): p is SubsPoint & { total: number } => p.total !== null
  )
  const firstPoint = filledPoints[0]
  const lastPoint = filledPoints[filledPoints.length - 1]
  const lastFilledIndex = pts.findIndex((p) => p.short === lastPoint.short)
  const totalGained = filledPoints.reduce((sum, p) => sum + p.gained, 0)
  const totalLost = filledPoints.reduce((sum, p) => sum + p.lost, 0)
  const netDelta = lastPoint.total - firstPoint.prev
  const netPct = ((netDelta / firstPoint.prev) * 100)
    .toFixed(1)
    .replace('.', ',')
  const netSign = netDelta >= 0 ? '+' : ''
  const isRecovery = selectedOrderCode === 'PED-2043'

  return (
    <div className='space-y-5'>
      <PageHeader
        title='Visão Geral'
        description='Saúde da base de assinantes, ganho líquido e andamento das entregas.'
        badge='Ciclo · Dezembro de 2026'
      />

      {/* Camada 1: Núcleo Obrigatório (4 KPIs) */}
      <section
        aria-label='Indicadores essenciais'
        className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'
      >
        <KpiCard
          label='Assinantes Ativos'
          value='340'
          delta='+19'
          deltaVariant='success'
          trailing={
            <svg
              viewBox='0 0 84 28'
              width='84'
              height='28'
              fill='none'
              aria-hidden='true'
            >
              <polyline
                points='2,23 16,20 30,18 44,17 58,11 72,8 82,4'
                stroke='var(--primary)'
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
              <circle cx='82' cy='4' r='2.5' fill='var(--primary)' />
            </svg>
          }
        />

        <KpiCard
          label='Ganho Líquido'
          value='R$ 34.890'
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
          label='Entregas do Ciclo'
          value='318 / 340'
          delta='93,5%'
          deltaVariant='neutral'
          footer={
            <div className='h-1.5 w-full overflow-hidden rounded-full border border-border bg-muted'>
              <div
                className='h-full bg-success'
                style={{ width: '93.5%' }}
              />
            </div>
          }
        />

        <KpiCard
          label='Retenção Mensal'
          value='96,2%'
          delta='+0,8 p.p.'
          deltaVariant='success'
          footer={
            <div className='space-y-1'>
              <div className='h-1.5 w-full overflow-hidden rounded-full border border-border bg-muted'>
                <div
                  className='h-full bg-success'
                  style={{ width: '96.2%' }}
                />
              </div>
              <div className='flex justify-between text-[11px] text-muted-foreground'>
                <span>Meta ≥ 95%</span>
                <span className='font-mono text-success-foreground'>
                  +1,2 p.p. acima
                </span>
              </div>
            </div>
          }
        />
      </section>

      {/* Bloco Principal Fixo: Evolução de Assinaturas + Status de Entregas */}
      <section
        aria-label='Evolução e Entregas'
        className='grid gap-4 lg:grid-cols-[1.35fr_1fr]'
      >
        <Card>
          <CardHeader className='space-y-3'>
            <div className='flex flex-row flex-wrap items-center justify-between gap-2'>
              <CardTitle className='text-sm'>Evolução de Assinaturas</CardTitle>
              <SegmentedControl
                ariaLabel='Período do gráfico de assinaturas'
                options={RANGE_OPTIONS}
                value={range}
                onValueChange={setRange}
              />
            </div>
            <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-border pt-2.5'>
              <div className='flex items-baseline gap-2'>
                <span className='font-mono text-xl font-bold tracking-tight tabular-nums'>
                  {lastPoint.total} ativos
                </span>
                <Badge
                  variant={netDelta >= 0 ? 'success' : 'danger'}
                  className='font-mono text-[11px]'
                >
                  {netSign}
                  {netDelta} ({netSign}
                  {netPct}%)
                </Badge>
              </div>
              <div className='flex items-center gap-3 font-mono text-xs tabular-nums'>
                <span className='text-success-foreground'>
                  +{totalGained} novas
                </span>
                <span className='text-muted-foreground' aria-hidden='true'>
                  ·
                </span>
                <span className='text-danger-foreground'>
                  -{totalLost} saídas
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className='h-[245px]'>
            <ResponsiveContainer width='100%' height='100%'>
              <AreaChart
                data={pts}
                margin={{ top: 20, right: 16, left: 4, bottom: 0 }}
              >
                <defs>
                  <linearGradient id='subsAreaFade' x1='0' y1='0' x2='0' y2='1'>
                    <stop
                      offset='0%'
                      stopColor='var(--primary)'
                      stopOpacity={0.16}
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
                {dayCfg && currentHour < 23 && (
                  <ReferenceLine
                    x='00h'
                    stroke='var(--input)'
                    strokeOpacity={0.65}
                    strokeDasharray='4 4'
                    label={{
                      value: 'Hoje',
                      position: 'insideTopRight',
                      fill: 'var(--muted-foreground)',
                      fontSize: 10,
                    }}
                  />
                )}
                <XAxis
                  dataKey='short'
                  tickLine={false}
                  axisLine={false}
                  fontSize={11.5}
                  tick={{ fill: 'var(--muted-foreground)' }}
                  ticks={dayCfg ? dayCfg.xTicks : undefined}
                  interval={dayCfg ? undefined : 0}
                  padding={{ left: 0, right: 0 }}
                />
                <YAxis
                  domain={[chartCfg.minY, chartCfg.maxY]}
                  ticks={chartCfg.ticks}
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  tick={{ fill: 'var(--muted-foreground)' }}
                  width={36}
                />
                <Tooltip
                  cursor={{
                    stroke: 'var(--primary)',
                    strokeDasharray: '3 3',
                    strokeWidth: 1.25,
                  }}
                  content={<SubsChartTooltip />}
                />
                <Area
                  type='monotone'
                  dataKey='total'
                  isAnimationActive={false}
                  connectNulls={false}
                  stroke='var(--primary)'
                  strokeWidth={2.5}
                  fill='url(#subsAreaFade)'
                  dot={(dotProps) => {
                    const { cx, cy, index, payload } = dotProps
                    const val = (payload as SubsPoint | undefined)?.total
                    if (
                      typeof cx !== 'number' ||
                      typeof cy !== 'number' ||
                      val === null ||
                      val === undefined
                    ) {
                      return <g key={index} />
                    }
                    const isFirst = index === 0
                    const isLast = index === lastFilledIndex

                    if (isLast) {
                      return (
                        <g key={index}>
                          <circle
                            cx={cx}
                            cy={cy}
                            r={8}
                            fill='var(--primary)'
                            fillOpacity={0.14}
                          />
                          <circle
                            cx={cx}
                            cy={cy}
                            r={4.5}
                            fill='var(--primary)'
                            stroke='var(--card)'
                            strokeWidth={2}
                          />
                          <text
                            x={cx}
                            y={cy - 11}
                            textAnchor='end'
                            className='fill-brand-text font-mono text-[11px] font-bold'
                          >
                            {val}
                          </text>
                        </g>
                      )
                    }

                    return (
                      <g key={index}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={range === 'day' ? 3 : 3.5}
                          fill='var(--card)'
                          stroke='var(--primary)'
                          strokeWidth={2}
                        />
                        {isFirst && (
                          <text
                            x={cx}
                            y={cy - 9}
                            textAnchor='start'
                            className='fill-muted-foreground font-mono text-[10.5px]'
                          >
                            {val}
                          </text>
                        )}
                      </g>
                    )
                  }}
                  activeDot={{
                    r: 5,
                    fill: 'var(--primary)',
                    stroke: 'var(--card)',
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className='flex flex-col justify-between'>
          <CardHeader className='flex flex-row items-start justify-between gap-2'>
            <div>
              <CardTitle className='text-sm'>
                Status de Entregas do Ciclo
              </CardTitle>
              <CardDescription className='text-xs'>
                Distribuição logística dos 340 pacotes programados.
              </CardDescription>
            </div>
            <Badge variant='info' className='font-mono'>
              340 pacotes
            </Badge>
          </CardHeader>

          <CardContent className='flex flex-1 flex-col justify-between gap-4'>
            <div
              aria-label='Proporção de status de entregas'
              className='flex h-3 w-full gap-0.5 overflow-hidden rounded-sm'
            >
              {DELIVERY_BREAKDOWN.map((item) => (
                <div
                  key={item.label}
                  className={item.colorClass}
                  style={{ width: `${item.pct}%` }}
                  title={`${item.label} ${item.pct}%`}
                />
              ))}
            </div>

            <div className='space-y-2 text-[13px]'>
              {DELIVERY_BREAKDOWN.map((item) => (
                <div
                  key={item.label}
                  className='flex items-center justify-between'
                >
                  <span className='flex items-center gap-2 text-muted-foreground'>
                    <span
                      aria-hidden='true'
                      className={`size-2 shrink-0 rounded-[2px] ${item.colorClass}`}
                    />
                    {item.label}
                  </span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      'danger' in item && item.danger
                        ? 'text-danger-foreground'
                        : 'text-foreground'
                    }`}
                  >
                    {item.count}{' '}
                    <span className='font-normal text-muted-foreground'>
                      ({item.pct}%)
                    </span>
                  </span>
                </div>
              ))}
            </div>

            <div className='mt-auto flex flex-wrap items-center justify-between gap-2 rounded-md border border-warning-border bg-warning-soft px-3 py-2 text-xs font-medium text-warning-foreground'>
              <span>2 pacotes aguardam reposição de grão torrado.</span>
              <Button
                type='button'
                variant='outline'
                size='sm'
                className='h-7 bg-card px-2.5 text-xs text-foreground'
                onClick={() => setSelectedOrderCode('PED-2041')}
              >
                Ver pedido
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Camada 2: Módulos Opcionais Configuráveis */}
      <OverviewWidgets onSelectOrder={setSelectedOrderCode} />

      {/* Drawer de Inspeção Rápida */}
      <EntityDrawer
        open={selectedOrderCode !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedOrderCode(null)
        }}
        title={selectedOrderCode ?? 'Detalhes'}
        description={
          isRecovery
            ? 'Cobrança em retentativa · Clube Café Especial'
            : 'Bloqueio de estoque · Clube Café Especial'
        }
        footer={
          <>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => setSelectedOrderCode(null)}
            >
              Fechar
            </Button>
            <Button asChild size='sm'>
              <Link to='/deliveries'>
                Acompanhar em Produção
              </Link>
            </Button>
          </>
        }
      >
        {isRecovery ? (
          <div className='space-y-3 text-sm'>
            <StatusBadge status='retentativa' />
            <p className='text-xs text-muted-foreground'>
              Tentativa inicial no cartão recusada. Próxima tentativa programada
              para daqui a 3 dias com envio paralelo de link Pix.
            </p>
            <div className='divide-y divide-border rounded-md border border-border px-3'>
              <div className='flex justify-between py-2 text-xs'>
                <span className='text-muted-foreground'>Valor da fatura</span>
                <strong className='font-mono'>R$ 114,90</strong>
              </div>
              <div className='flex justify-between py-2 text-xs'>
                <span className='text-muted-foreground'>Ciclo</span>
                <strong className='font-mono'>12/2026</strong>
              </div>
            </div>
          </div>
        ) : (
          <div className='space-y-3 text-sm'>
            <StatusBadge status='falta_insumo' />
            <p className='text-xs text-muted-foreground'>
              O item &quot;Grão Torra Média 250g&quot; atingiu saldo zero. Assim
              que a reposição for registrada, a etiqueta será liberada.
            </p>
            <div className='divide-y divide-border rounded-md border border-border px-3'>
              <div className='flex justify-between py-2 text-xs'>
                <span className='text-muted-foreground'>Assinante</span>
                <strong>Marina S. · São Paulo/SP</strong>
              </div>
              <div className='flex justify-between py-2 text-xs'>
                <span className='text-muted-foreground'>Pagamento</span>
                <Badge variant='success'>Pago via Pix</Badge>
              </div>
            </div>
          </div>
        )}
      </EntityDrawer>
    </div>
  )
}
