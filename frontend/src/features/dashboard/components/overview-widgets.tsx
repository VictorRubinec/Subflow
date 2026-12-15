import { Link } from '@tanstack/react-router'
import {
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
import {
  type OverviewWidgetId,
  type PlanChartMode,
  usePreferencesStore,
} from '@/stores/preferences-store'

const PLAN_MODE_OPTIONS: readonly SegmentedOption<PlanChartMode>[] = [
  { value: 'both', label: 'Ambos' },
  { value: 'bar', label: 'Barra' },
  { value: 'donut', label: 'Rosca' },
]

interface OverviewWidgetsProps {
  onSelectOrder: (orderCode: string) => void
}

export function OverviewWidgets({ onSelectOrder }: OverviewWidgetsProps) {
  const overviewWidgets = usePreferencesStore((s) => s.overviewWidgets)
  const planChartMode = usePreferencesStore((s) => s.planChartMode)
  const setPlanChartMode = usePreferencesStore((s) => s.setPlanChartMode)

  const active = overviewWidgets.filter((w) => w.enabled)

  if (active.length === 0) {
    return (
      <Card className='border-dashed bg-muted/40 py-10 text-center'>
        <CardContent className='flex flex-col items-center gap-2'>
          <p className='font-jakarta text-sm font-bold'>
            Nenhum módulo opcional ativo
          </p>
          <p className='max-w-md text-xs text-muted-foreground'>
            Os indicadores essenciais e a evolução financeira permanecem fixos
            acima. Você pode ativar módulos em Configurações.
          </p>
          <Button asChild size='sm' className='mt-2'>
            <Link to='/settings' hash='painel'>
              Configurar módulos
            </Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <section
      aria-label='Módulos do painel'
      className='grid gap-4 md:grid-cols-2'
    >
      {active.map((w) => (
        <WidgetCard
          key={w.id}
          id={w.id}
          planChartMode={planChartMode}
          onPlanChartModeChange={setPlanChartMode}
          onSelectOrder={onSelectOrder}
        />
      ))}
    </section>
  )
}

function WidgetCard({
  id,
  planChartMode,
  onPlanChartModeChange,
  onSelectOrder,
}: {
  id: OverviewWidgetId
  planChartMode: PlanChartMode
  onPlanChartModeChange: (m: PlanChartMode) => void
  onSelectOrder: (code: string) => void
}) {
  if (id === 'satisfacao') {
    const bars = [
      { stars: '5★', pct: 82 },
      { stars: '4★', pct: 12 },
      { stars: '3★', pct: 4 },
      { stars: '2★', pct: 1 },
      { stars: '1★', pct: 1 },
    ]
    const comments = [
      {
        author: 'Marina S. · Café Especial',
        tag: 'Curadoria',
        variant: 'brand' as const,
        text: 'Torra fresca e guia de extração muito claro. Chegou antes do prazo.',
      },
      {
        author: 'Rafael C. · Edição Reserva',
        tag: 'Embalagem',
        variant: 'success' as const,
        text: 'Caixa bem protegida e lacre intacto.',
      },
      {
        author: 'Camila T. · Kit Moído',
        tag: 'Prazo',
        variant: 'warning' as const,
        text: 'Café excelente, apenas a transportadora atrasou 1 dia na região.',
      },
    ]

    return (
      <Card>
        <CardHeader className='flex flex-row items-start justify-between gap-3'>
          <div>
            <CardTitle className='text-sm'>Satisfação &amp; Comentários</CardTitle>
            <CardDescription className='text-xs'>
              Avaliação média dos assinantes após o recebimento da caixa.
            </CardDescription>
          </div>
          <Badge variant='neutral' className='font-mono'>
            128 notas
          </Badge>
        </CardHeader>
        <CardContent className='space-y-3'>
          <div className='flex items-center gap-5 border-b border-border pb-3'>
            <div>
              <div className='font-mono text-3xl font-bold tabular-nums'>
                4,8
              </div>
              <div className='text-[11px] text-muted-foreground'>de 5,0</div>
            </div>
            <div className='flex-1 space-y-1'>
              {bars.map((b) => (
                <div
                  key={b.stars}
                  className='grid grid-cols-[26px_1fr_34px] items-center gap-2 text-[11px] text-muted-foreground'
                >
                  <span className='font-mono'>{b.stars}</span>
                  <div className='h-1.5 overflow-hidden rounded-full border border-border bg-muted'>
                    <div
                      className='h-full bg-primary'
                      style={{ width: `${b.pct}%` }}
                    />
                  </div>
                  <span className='text-right font-mono'>{b.pct}%</span>
                </div>
              ))}
            </div>
          </div>
          <div className='divide-y divide-border'>
            {comments.map((c) => (
              <div key={c.author} className='space-y-1 py-2 first:pt-0 last:pb-0'>
                <div className='flex items-center justify-between text-xs'>
                  <strong>{c.author}</strong>
                  <Badge variant={c.variant}>{c.tag}</Badge>
                </div>
                <p className='text-xs text-muted-foreground'>{c.text}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (id === 'planos') {
    const showBar = planChartMode === 'both' || planChartMode === 'bar'
    const showDonut = planChartMode === 'both' || planChartMode === 'donut'

    return (
      <Card>
        <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3'>
          <div>
            <CardTitle className='text-sm'>
              Níveis de Assinatura (2 Tiers)
            </CardTitle>
            <CardDescription className='text-xs'>
              Participação percentual e separação do total por nível.
            </CardDescription>
          </div>
          <SegmentedControl
            ariaLabel='Formato do gráfico de níveis'
            options={PLAN_MODE_OPTIONS}
            value={planChartMode}
            onValueChange={onPlanChartModeChange}
          />
        </CardHeader>
        <CardContent className='space-y-4'>
          <div
            className={
              planChartMode === 'both'
                ? 'grid items-center gap-5 sm:grid-cols-[1fr_auto]'
                : ''
            }
          >
            {showBar && (
              <div className='space-y-3'>
                <div className='flex h-2.5 w-full gap-0.5 overflow-hidden rounded-sm'>
                  <div
                    className='bg-primary'
                    style={{ width: '65.9%' }}
                    title='Nível Essencial: 65,9%'
                  />
                  <div
                    className='bg-info'
                    style={{ width: '34.1%' }}
                    title='Nível Reserva: 34,1%'
                  />
                </div>
                <div className='space-y-1.5 text-xs'>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='flex items-center gap-2 font-semibold'>
                      <span
                        aria-hidden='true'
                        className='size-2 shrink-0 rounded-full bg-primary'
                      />
                      Nível 1 · Essencial
                    </span>
                    <span className='font-mono tabular-nums'>
                      <strong>65,9%</strong>{' '}
                      <span className='text-muted-foreground'>(224)</span>
                    </span>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='flex items-center gap-2 font-semibold'>
                      <span
                        aria-hidden='true'
                        className='size-2 shrink-0 rounded-full bg-info'
                      />
                      Nível 2 · Reserva
                    </span>
                    <span className='font-mono tabular-nums'>
                      <strong>34,1%</strong>{' '}
                      <span className='text-muted-foreground'>(116)</span>
                    </span>
                  </div>
                </div>
              </div>
            )}

            {showDonut && (
              <div className='flex items-center gap-4'>
                <svg
                  viewBox='0 0 112 112'
                  width='112'
                  height='112'
                  role='img'
                  aria-label='Rosca de separação por nível de assinatura'
                >
                  <circle
                    cx='56'
                    cy='56'
                    r='42'
                    fill='none'
                    stroke='var(--muted)'
                    strokeWidth='14'
                  />
                  <circle
                    cx='56'
                    cy='56'
                    r='42'
                    fill='none'
                    stroke='var(--primary)'
                    strokeWidth='14'
                    strokeDasharray='173.9 263.89'
                    transform='rotate(-90 56 56)'
                  />
                  <circle
                    cx='56'
                    cy='56'
                    r='42'
                    fill='none'
                    stroke='var(--info)'
                    strokeWidth='14'
                    strokeDasharray='90.0 263.89'
                    strokeDashoffset='-173.9'
                    transform='rotate(-90 56 56)'
                  />
                  <text
                    x='56'
                    y='54'
                    textAnchor='middle'
                    className='fill-foreground font-mono text-sm font-bold'
                  >
                    340
                  </text>
                  <text
                    x='56'
                    y='68'
                    textAnchor='middle'
                    className='fill-muted-foreground text-[9.5px]'
                  >
                    ativos
                  </text>
                </svg>
                {planChartMode === 'donut' && (
                  <div className='min-w-[160px] flex-1 space-y-2 text-xs'>
                    <div className='flex items-center justify-between gap-3'>
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          aria-hidden='true'
                          className='size-2 shrink-0 rounded-[2px] bg-primary'
                        />
                        Nível 1 · Essencial
                      </span>
                      <span className='font-mono tabular-nums'>
                        <strong>224</strong> (65,9%)
                      </span>
                    </div>
                    <div className='flex items-center justify-between gap-3'>
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          aria-hidden='true'
                          className='size-2 shrink-0 rounded-[2px] bg-info'
                        />
                        Nível 2 · Reserva
                      </span>
                      <span className='font-mono tabular-nums'>
                        <strong>116</strong> (34,1%)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className='grid gap-3 border-t border-border pt-3 sm:grid-cols-2'>
            <div className='space-y-1 rounded-md border border-border bg-muted/50 p-3'>
              <div className='flex justify-between text-xs'>
                <strong>Essencial</strong>
                <span className='font-mono text-muted-foreground'>
                  R$ 79,90/mês
                </span>
              </div>
              <div className='flex justify-between text-xs text-muted-foreground'>
                <span>Receita bruta</span>
                <strong className='font-mono text-foreground'>
                  R$ 22.377,60
                </strong>
              </div>
              <div className='flex justify-between text-xs text-muted-foreground'>
                <span>Retenção</span>
                <strong className='font-mono text-success-foreground'>
                  95,4%
                </strong>
              </div>
            </div>

            <div className='space-y-1 rounded-md border border-border bg-muted/50 p-3'>
              <div className='flex justify-between text-xs'>
                <strong>Reserva</strong>
                <span className='font-mono text-muted-foreground'>
                  R$ 139,90/mês
                </span>
              </div>
              <div className='flex justify-between text-xs text-muted-foreground'>
                <span>Receita bruta</span>
                <strong className='font-mono text-foreground'>
                  R$ 18.192,40
                </strong>
              </div>
              <div className='flex justify-between text-xs text-muted-foreground'>
                <span>Retenção</span>
                <strong className='font-mono text-success-foreground'>
                  97,8%
                </strong>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (id === 'resumo_financeiro') {
    return (
      <Card>
        <CardHeader className='flex flex-row items-start justify-between gap-3'>
          <div>
            <CardTitle className='text-sm'>
              Resumo Financeiro
            </CardTitle>
            <CardDescription className='text-xs'>
              Composição do faturamento bruto até o repasse líquido.
            </CardDescription>
          </div>
          <Badge variant='success' className='font-mono'>
            86% líquido
          </Badge>
        </CardHeader>
        <CardContent className='space-y-3'>
          <div className='flex items-baseline justify-between'>
            <span className='font-mono text-2xl font-semibold tabular-nums'>
              R$ 40.570,00
            </span>
            <span className='text-xs text-muted-foreground'>
              Faturamento bruto
            </span>
          </div>
          <div className='flex h-2 w-full gap-0.5 overflow-hidden rounded-sm'>
            <div className='bg-primary' style={{ width: '86%' }} />
            <div className='bg-muted-foreground' style={{ width: '10%' }} />
            <div className='bg-info' style={{ width: '4%' }} />
          </div>
          <div className='grid grid-cols-1 gap-3 border-t border-border pt-3 text-xs sm:grid-cols-3'>
            <div>
              <div className='text-muted-foreground'>Líquido Parceiro</div>
              <div className='font-mono font-semibold text-brand-text'>
                R$ 34.890,20
              </div>
            </div>
            <div>
              <div className='text-muted-foreground'>Taxa SubFlow (10%)</div>
              <div className='font-mono font-semibold'>R$ 4.057,00</div>
            </div>
            <div>
              <div className='text-muted-foreground'>Taxa Gateway (4%)</div>
              <div className='font-mono font-semibold'>R$ 1.622,80</div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (id === 'meios_pagamento') {
    return (
      <Card>
        <CardHeader className='flex flex-row items-start justify-between gap-3'>
          <div>
            <CardTitle className='text-sm'>Meios de Pagamento</CardTitle>
            <CardDescription className='text-xs'>
              Participação nas cobranças aprovadas do ciclo.
            </CardDescription>
          </div>
          <Badge variant='neutral' className='font-mono'>
            340 cobranças
          </Badge>
        </CardHeader>
        <CardContent className='flex flex-wrap items-center gap-5'>
          <svg
            viewBox='0 0 140 140'
            width='128'
            height='128'
            role='img'
            aria-label='Distribuição por meio de pagamento'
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
              className='fill-foreground font-mono text-base font-bold'
            >
              340
            </text>
            <text
              x='70'
              y='83'
              textAnchor='middle'
              className='fill-muted-foreground text-[10px]'
            >
              aprovadas
            </text>
          </svg>
          <div className='min-w-[170px] flex-1 space-y-2.5 text-xs'>
            <div className='flex items-center justify-between gap-2'>
              <span className='flex items-center gap-2 text-muted-foreground'>
                <span
                  aria-hidden='true'
                  className='size-2 shrink-0 rounded-full bg-primary'
                />
                Cartão de Crédito
              </span>
              <span className='font-mono font-semibold tabular-nums'>62%</span>
            </div>
            <div className='flex items-center justify-between gap-2'>
              <span className='flex items-center gap-2 text-muted-foreground'>
                <span
                  aria-hidden='true'
                  className='size-2 shrink-0 rounded-full bg-success'
                />
                Pix Recorrente
              </span>
              <span className='font-mono font-semibold tabular-nums'>28%</span>
            </div>
            <div className='flex items-center justify-between gap-2'>
              <span className='flex items-center gap-2 text-muted-foreground'>
                <span
                  aria-hidden='true'
                  className='size-2 shrink-0 rounded-full bg-warning'
                />
                Boleto Bancário
              </span>
              <span className='font-mono font-semibold tabular-nums'>10%</span>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (id === 'recuperacao') {
    const items = [
      {
        code: 'PED-2043',
        name: 'Juliana M.',
        sub: 'Clube Café Especial · Próxima tentativa amanhã',
        status: 'retentativa' as const,
        val: 'R$ 114,90',
      },
      {
        code: 'PED-2044',
        name: 'Bruno A.',
        sub: 'Edição Reserva · Link Pix enviado',
        status: 'retentativa' as const,
        val: 'R$ 144,90',
      },
      {
        code: 'PED-2045',
        name: 'Fernanda L.',
        sub: 'Clube Café Especial · Cartão expirado',
        status: 'bloqueado' as const,
        val: 'R$ 114,90',
      },
    ]

    return (
      <Card>
        <CardHeader className='flex flex-row items-start justify-between gap-3'>
          <div>
            <CardTitle className='text-sm'>Cobranças em Recuperação</CardTitle>
            <CardDescription className='text-xs'>
              Faturas em retentativa automática (1, 3 e 7 dias após a falha).
            </CardDescription>
          </div>
          <Badge variant='warning' className='font-mono'>
            R$ 374,70
          </Badge>
        </CardHeader>
        <CardContent className='divide-y divide-border'>
          {items.map((item) => (
            <button
              key={item.code}
              type='button'
              onClick={() => onSelectOrder(item.code)}
              className='flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors first:pt-0 last:pb-0 hover:text-brand-text focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
            >
              <div className='min-w-0'>
                <div className='text-xs font-semibold'>{item.name}</div>
                <div className='truncate text-xs text-muted-foreground'>
                  {item.sub}
                </div>
              </div>
              <div className='shrink-0 text-right'>
                <StatusBadge status={item.status} />
                <div className='mt-0.5 font-mono text-xs'>{item.val}</div>
              </div>
            </button>
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className='flex flex-row items-start justify-between gap-3'>
        <div>
          <CardTitle className='text-sm'>Saúde da Integração</CardTitle>
          <CardDescription className='text-xs'>
            Conexões ativas com checkout externo e provedores.
          </CardDescription>
        </div>
        <StatusBadge status='operacional' />
      </CardHeader>
      <CardContent className='divide-y divide-border text-xs'>
        <div className='flex items-center justify-between py-2 first:pt-0'>
          <span>Mercado Pago OAuth</span>
          <Badge variant='success'>Conectado</Badge>
        </div>
        <div className='flex items-center justify-between py-2'>
          <span>Chave de API Produção</span>
          <Badge variant='success'>Ativa</Badge>
        </div>
        <div className='flex items-center justify-between py-2'>
          <span>Webhooks de Assinatura</span>
          <Badge variant='success' className='font-mono'>
            99,8%
          </Badge>
        </div>
        <div className='flex items-center justify-between py-2 last:pb-0'>
          <span>Cotação e Etiquetas</span>
          <Badge variant='brand'>Melhor Envio</Badge>
        </div>
      </CardContent>
    </Card>
  )
}
