export type SubscriberTier = 'essencial' | 'reserva'
export type PaymentMethod = 'cartao' | 'pix' | 'boleto'
export type SubscriberStatus =
  | 'ativo'
  | 'retentativa'
  | 'falta_insumo'
  | 'pausado'
  | 'cancelado'

export interface SubscriberOrder {
  code: string
  cycle: string
  date: string
  grossCents: number
  netCents: number
  status:
    | 'entregue'
    | 'em_transito'
    | 'falta_insumo'
    | 'retentativa'
    | 'pendente'
  trackingCode?: string
}

export interface SubscriberReview {
  id: string
  date: string
  rating: 1 | 2 | 3 | 4 | 5
  planLabel: string
  comment: string
}

export interface Subscriber {
  id: string
  maskedName: string
  cityUf: string
  tier: SubscriberTier
  planName: string
  monthlyCents: number
  shippingCents: number
  paymentMethod: PaymentMethod
  cardLast4?: string
  billingDay: number
  joinedAt: string
  nextBillingAt: string | null
  status: SubscriberStatus
  dunningInfo?: string
  lgpdRequested?: boolean
  cancelReason?: string
  orders: SubscriberOrder[]
  reviews: SubscriberReview[]
}

export const TIER_LABELS: Record<SubscriberTier, string> = {
  essencial: 'Nível 1 · Essencial',
  reserva: 'Nível 2 · Reserva',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cartao: 'Cartão',
  pix: 'Pix',
  boleto: 'Boleto',
}

export function formatCurrencyCents(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value
  if (/[",;\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}

export function buildSubscribersCsv(rows: readonly Subscriber[]): string {
  const header = [
    'Assinante',
    'Cidade/UF',
    'Nivel',
    'Plano',
    'Valor Mensal',
    'Frete',
    'Pagamento',
    'Dia Cobranca',
    'Status',
    'Adesao',
    'Proxima Renovacao',
  ]

  const lines = rows.map((sub) =>
    [
      sub.maskedName,
      sub.cityUf,
      TIER_LABELS[sub.tier],
      sub.planName,
      formatCurrencyCents(sub.monthlyCents),
      formatCurrencyCents(sub.shippingCents),
      PAYMENT_METHOD_LABELS[sub.paymentMethod],
      `Dia ${sub.billingDay}`,
      sub.status,
      sub.joinedAt,
      sub.nextBillingAt ?? '—',
    ]
      .map(escapeCsvCell)
      .join(';')
  )

  return [header.map(escapeCsvCell).join(';'), ...lines].join('\n')
}

export const INITIAL_SUBSCRIBERS: Subscriber[] = [
  {
    id: 'sub-1042',
    maskedName: 'Marina S.',
    cityUf: 'São Paulo / SP',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    monthlyCents: 7990,
    shippingCents: 1490,
    paymentMethod: 'cartao',
    cardLast4: '4821',
    billingDay: 10,
    joinedAt: '10/06/2026',
    nextBillingAt: '10/01/2027',
    status: 'ativo',
    orders: [
      {
        code: 'PED-2041',
        cycle: 'Ciclo 12/2026',
        date: '10/12/2026',
        grossCents: 9480,
        netCents: 7191,
        status: 'em_transito',
        trackingCode: 'ME-BR88412091',
      },
      {
        code: 'PED-1962',
        cycle: 'Ciclo 11/2026',
        date: '10/11/2026',
        grossCents: 9480,
        netCents: 7191,
        status: 'entregue',
        trackingCode: 'ME-BR87104422',
      },
      {
        code: 'PED-1884',
        cycle: 'Ciclo 10/2026',
        date: '10/10/2026',
        grossCents: 9480,
        netCents: 7191,
        status: 'entregue',
        trackingCode: 'ME-BR86091234',
      },
    ],
    reviews: [
      {
        id: 'rev-1',
        date: '18/11/2026',
        rating: 5,
        planLabel: 'Clube Café Especial',
        comment:
          'Torra fresca e embalagem impecável. Chegou antes do prazo previsto.',
      },
      {
        id: 'rev-2',
        date: '19/10/2026',
        rating: 5,
        planLabel: 'Clube Café Especial',
        comment: 'Notas sensoriais bem fiéis à ficha de degustação.',
      },
    ],
  },
  {
    id: 'sub-1043',
    maskedName: 'Rafael C.',
    cityUf: 'Curitiba / PR',
    tier: 'reserva',
    planName: 'Edição Reserva',
    monthlyCents: 13990,
    shippingCents: 1690,
    paymentMethod: 'pix',
    billingDay: 12,
    joinedAt: '12/05/2026',
    nextBillingAt: '12/01/2027',
    status: 'ativo',
    orders: [
      {
        code: 'PED-2042',
        cycle: 'Ciclo 12/2026',
        date: '12/12/2026',
        grossCents: 15680,
        netCents: 12591,
        status: 'entregue',
        trackingCode: 'ME-BR88412990',
      },
      {
        code: 'PED-1970',
        cycle: 'Ciclo 11/2026',
        date: '12/11/2026',
        grossCents: 15680,
        netCents: 12591,
        status: 'entregue',
        trackingCode: 'ME-BR87119002',
      },
    ],
    reviews: [
      {
        id: 'rev-3',
        date: '13/12/2026',
        rating: 5,
        planLabel: 'Edição Reserva',
        comment: 'Microlote do Sul de Minas excelente, melhor ciclo até agora.',
      },
    ],
  },
  {
    id: 'sub-1044',
    maskedName: 'Lucas M.',
    cityUf: 'Belo Horizonte / MG',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    monthlyCents: 7990,
    shippingCents: 1550,
    paymentMethod: 'cartao',
    cardLast4: '1194',
    billingDay: 11,
    joinedAt: '11/04/2026',
    nextBillingAt: '11/01/2027',
    status: 'retentativa',
    dunningInfo: 'Tentativa 2/3 (D+3) · Próxima cobrança automática amanhã.',
    orders: [
      {
        code: 'PED-2043',
        cycle: 'Ciclo 12/2026',
        date: '11/12/2026',
        grossCents: 9540,
        netCents: 7191,
        status: 'retentativa',
      },
      {
        code: 'PED-1968',
        cycle: 'Ciclo 11/2026',
        date: '11/11/2026',
        grossCents: 9540,
        netCents: 7191,
        status: 'entregue',
        trackingCode: 'ME-BR87112219',
      },
    ],
    reviews: [
      {
        id: 'rev-4',
        date: '16/11/2026',
        rating: 4,
        planLabel: 'Clube Café Especial',
        comment: 'Café ótimo, só a caixa externa chegou um pouco amassada.',
      },
    ],
  },
  {
    id: 'sub-1045',
    maskedName: 'Fernanda A.',
    cityUf: 'Porto Alegre / RS',
    tier: 'reserva',
    planName: 'Edição Reserva',
    monthlyCents: 13990,
    shippingCents: 1890,
    paymentMethod: 'pix',
    billingDay: 12,
    joinedAt: '12/07/2026',
    nextBillingAt: '12/01/2027',
    status: 'retentativa',
    dunningInfo: 'Link Pix D-5 expirado · Aguardando reenvio ao titular.',
    orders: [
      {
        code: 'PED-2044',
        cycle: 'Ciclo 12/2026',
        date: '12/12/2026',
        grossCents: 15880,
        netCents: 12591,
        status: 'retentativa',
      },
      {
        code: 'PED-1975',
        cycle: 'Ciclo 11/2026',
        date: '12/11/2026',
        grossCents: 15880,
        netCents: 12591,
        status: 'entregue',
        trackingCode: 'ME-BR87148870',
      },
    ],
    reviews: [],
  },
  {
    id: 'sub-1046',
    maskedName: 'Thiago R.',
    cityUf: 'Florianópolis / SC',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    monthlyCents: 7990,
    shippingCents: 1620,
    paymentMethod: 'cartao',
    cardLast4: '9032',
    billingDay: 13,
    joinedAt: '13/08/2026',
    nextBillingAt: '13/01/2027',
    status: 'retentativa',
    dunningInfo: 'Cartão expirado · Tentativa 1/3 (D+1).',
    orders: [
      {
        code: 'PED-2045',
        cycle: 'Ciclo 12/2026',
        date: '13/12/2026',
        grossCents: 9610,
        netCents: 7191,
        status: 'retentativa',
      },
    ],
    reviews: [],
  },
  {
    id: 'sub-1047',
    maskedName: 'Camila T.',
    cityUf: 'Campinas / SP',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    monthlyCents: 7990,
    shippingCents: 1390,
    paymentMethod: 'cartao',
    cardLast4: '7740',
    billingDay: 14,
    joinedAt: '14/03/2026',
    nextBillingAt: '14/01/2027',
    status: 'falta_insumo',
    orders: [
      {
        code: 'PED-2046',
        cycle: 'Ciclo 12/2026',
        date: '14/12/2026',
        grossCents: 9380,
        netCents: 7191,
        status: 'falta_insumo',
      },
      {
        code: 'PED-1981',
        cycle: 'Ciclo 11/2026',
        date: '14/11/2026',
        grossCents: 9380,
        netCents: 7191,
        status: 'entregue',
        trackingCode: 'ME-BR87180044',
      },
    ],
    reviews: [
      {
        id: 'rev-5',
        date: '20/11/2026',
        rating: 5,
        planLabel: 'Clube Café Especial',
        comment: 'Assino há meses e sempre vem bem embalado.',
      },
    ],
  },
  {
    id: 'sub-1048',
    maskedName: 'Bruno V.',
    cityUf: 'Rio de Janeiro / RJ',
    tier: 'reserva',
    planName: 'Edição Reserva',
    monthlyCents: 13990,
    shippingCents: 1750,
    paymentMethod: 'boleto',
    billingDay: 5,
    joinedAt: '05/05/2026',
    nextBillingAt: '05/01/2027',
    status: 'ativo',
    orders: [
      {
        code: 'PED-2029',
        cycle: 'Ciclo 12/2026',
        date: '05/12/2026',
        grossCents: 15740,
        netCents: 12591,
        status: 'entregue',
        trackingCode: 'ME-BR88351009',
      },
      {
        code: 'PED-1940',
        cycle: 'Ciclo 11/2026',
        date: '05/11/2026',
        grossCents: 15740,
        netCents: 12591,
        status: 'entregue',
        trackingCode: 'ME-BR87020118',
      },
    ],
    reviews: [
      {
        id: 'rev-6',
        date: '09/12/2026',
        rating: 4,
        planLabel: 'Edição Reserva',
        comment: 'Boleto compensou rápido e o café veio com torra recente.',
      },
    ],
  },
  {
    id: 'sub-1049',
    maskedName: 'Juliana P.',
    cityUf: 'Brasília / DF',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    monthlyCents: 7990,
    shippingCents: 1690,
    paymentMethod: 'pix',
    billingDay: 8,
    joinedAt: '08/09/2026',
    nextBillingAt: '08/01/2027',
    status: 'ativo',
    orders: [
      {
        code: 'PED-2034',
        cycle: 'Ciclo 12/2026',
        date: '08/12/2026',
        grossCents: 9680,
        netCents: 7191,
        status: 'em_transito',
        trackingCode: 'ME-BR88390041',
      },
    ],
    reviews: [],
  },
  {
    id: 'sub-1050',
    maskedName: 'Eduardo L.',
    cityUf: 'Recife / PE',
    tier: 'reserva',
    planName: 'Edição Reserva',
    monthlyCents: 13990,
    shippingCents: 2290,
    paymentMethod: 'cartao',
    cardLast4: '3518',
    billingDay: 15,
    joinedAt: '15/06/2026',
    nextBillingAt: '15/01/2027',
    status: 'pausado',
    orders: [
      {
        code: 'PED-1988',
        cycle: 'Ciclo 11/2026',
        date: '15/11/2026',
        grossCents: 16280,
        netCents: 12591,
        status: 'entregue',
        trackingCode: 'ME-BR87209112',
      },
    ],
    reviews: [
      {
        id: 'rev-7',
        date: '22/11/2026',
        rating: 5,
        planLabel: 'Edição Reserva',
        comment: 'Pausei por viagem, mas volto no próximo ciclo.',
      },
    ],
  },
  {
    id: 'sub-1051',
    maskedName: 'Patrícia G.',
    cityUf: 'Salvador / BA',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    monthlyCents: 7990,
    shippingCents: 2150,
    paymentMethod: 'boleto',
    billingDay: 20,
    joinedAt: '20/04/2026',
    nextBillingAt: '20/12/2026',
    status: 'ativo',
    orders: [
      {
        code: 'PED-1995',
        cycle: 'Ciclo 11/2026',
        date: '20/11/2026',
        grossCents: 10140,
        netCents: 7191,
        status: 'entregue',
        trackingCode: 'ME-BR87311004',
      },
    ],
    reviews: [],
  },
  {
    id: 'sub-1052',
    maskedName: 'Gustavo N.',
    cityUf: 'Goiânia / GO',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    monthlyCents: 7990,
    shippingCents: 1650,
    paymentMethod: 'cartao',
    cardLast4: '6204',
    billingDay: 4,
    joinedAt: '04/02/2026',
    nextBillingAt: null,
    status: 'cancelado',
    cancelReason: 'Solicitação do assinante: excesso de estoque em casa.',
    orders: [
      {
        code: 'PED-1931',
        cycle: 'Ciclo 11/2026',
        date: '04/11/2026',
        grossCents: 9640,
        netCents: 7191,
        status: 'entregue',
        trackingCode: 'ME-BR87004199',
      },
    ],
    reviews: [
      {
        id: 'rev-8',
        date: '10/11/2026',
        rating: 4,
        planLabel: 'Clube Café Especial',
        comment: 'Bom custo-benefício.',
      },
    ],
  },
  {
    id: 'sub-1053',
    maskedName: 'Aline B.',
    cityUf: 'Vitória / ES',
    tier: 'reserva',
    planName: 'Edição Reserva',
    monthlyCents: 13990,
    shippingCents: 1690,
    paymentMethod: 'cartao',
    cardLast4: '8490',
    billingDay: 18,
    joinedAt: '18/08/2026',
    nextBillingAt: '18/12/2026',
    status: 'ativo',
    orders: [
      {
        code: 'PED-1991',
        cycle: 'Ciclo 11/2026',
        date: '18/11/2026',
        grossCents: 15680,
        netCents: 12591,
        status: 'entregue',
        trackingCode: 'ME-BR87290033',
      },
    ],
    reviews: [
      {
        id: 'rev-9',
        date: '25/11/2026',
        rating: 5,
        planLabel: 'Edição Reserva',
        comment: 'Grãos muito aromáticos e entrega pontual.',
      },
    ],
  },
  {
    id: 'sub-1054',
    maskedName: 'Henrique F.',
    cityUf: 'Ribeirão Preto / SP',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    monthlyCents: 7990,
    shippingCents: 1390,
    paymentMethod: 'pix',
    billingDay: 22,
    joinedAt: '22/07/2026',
    nextBillingAt: '22/12/2026',
    status: 'pausado',
    orders: [
      {
        code: 'PED-2002',
        cycle: 'Ciclo 11/2026',
        date: '22/11/2026',
        grossCents: 9380,
        netCents: 7191,
        status: 'entregue',
        trackingCode: 'ME-BR87355120',
      },
    ],
    reviews: [],
  },
  {
    id: 'sub-1055',
    maskedName: 'Beatriz D.',
    cityUf: 'Florianópolis / SC',
    tier: 'reserva',
    planName: 'Edição Reserva',
    monthlyCents: 13990,
    shippingCents: 1620,
    paymentMethod: 'cartao',
    cardLast4: '2015',
    billingDay: 25,
    joinedAt: '25/09/2026',
    nextBillingAt: '25/12/2026',
    status: 'ativo',
    orders: [
      {
        code: 'PED-2008',
        cycle: 'Ciclo 11/2026',
        date: '25/11/2026',
        grossCents: 15610,
        netCents: 12591,
        status: 'entregue',
        trackingCode: 'ME-BR87400918',
      },
    ],
    reviews: [
      {
        id: 'rev-10',
        date: '30/11/2026',
        rating: 5,
        planLabel: 'Edição Reserva',
        comment: 'Excelente curadoria mensal.',
      },
    ],
  },
]
