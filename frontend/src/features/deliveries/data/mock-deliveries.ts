import {
  TIER_LABELS,
  formatCurrencyCents,
  type SubscriberTier,
} from '@/features/subscribers/data/mock-subscribers'

export type DeliveryStage =
  | 'pedido_feito'
  | 'falta_insumo'
  | 'confeccao'
  | 'etiqueta'
  | 'em_transito'
  | 'entregue'

export interface TrackingEvent {
  id: string
  dateTime: string
  title: string
  location: string
  detail?: string
}

export interface Delivery {
  id: string
  orderCode: string
  cycle: string
  subscriberName: string
  cityUf: string
  tier: SubscriberTier
  planName: string
  itemsSummary: string
  carrier: string
  shippingCents: number
  stage: DeliveryStage
  stageStep: 1 | 2 | 3 | 4 | 5 | 6
  createdAt: string
  dispatchedAt?: string
  estimatedOrDeliveredAt: string
  trackingCode?: string
  trackingEvents?: TrackingEvent[]
  blockedSku?: string
  stockAlert?: string
  incidentNote?: string
}

export const PIPELINE_STEPS: readonly { step: 1 | 2 | 3 | 4 | 5 | 6; label: string }[] = [
  { step: 1, label: 'Pedido feito' },
  { step: 2, label: 'Verif. estoque' },
  { step: 3, label: 'Confecção' },
  { step: 4, label: 'Etiqueta' },
  { step: 5, label: 'Enviado' },
  { step: 6, label: 'Finalizado' },
]

const STAGE_CSV_LABELS: Record<DeliveryStage, string> = {
  pedido_feito: 'Pedido feito',
  falta_insumo: 'Aguardando insumo',
  confeccao: 'Em confecção',
  etiqueta: 'Etiqueta pronta',
  em_transito: 'Em trânsito',
  entregue: 'Entregue',
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value
  if (/[",;\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}

export function buildDeliveriesCsv(rows: readonly Delivery[]): string {
  const header = [
    'Pedido',
    'Ciclo',
    'Assinante',
    'Cidade/UF',
    'Nivel',
    'Plano',
    'Estagio',
    'Transportadora',
    'Rastreio',
    'Frete',
    'Previsao/Entrega',
  ]

  const lines = rows.map((del) =>
    [
      del.orderCode,
      del.cycle,
      del.subscriberName,
      del.cityUf,
      TIER_LABELS[del.tier],
      del.planName,
      STAGE_CSV_LABELS[del.stage],
      del.carrier,
      del.trackingCode ?? 'Aguardando emissão',
      formatCurrencyCents(del.shippingCents),
      del.estimatedOrDeliveredAt,
    ]
      .map(escapeCsvCell)
      .join(';')
  )

  return [header.map(escapeCsvCell).join(';'), ...lines].join('\n')
}

export const INITIAL_DELIVERIES: Delivery[] = [
  {
    id: 'del-2041',
    orderCode: 'PED-2041',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Marina S.',
    cityUf: 'São Paulo / SP',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    itemsSummary: '250g Grão Torrado + Ficha Sensorial',
    carrier: 'Jadlog .Package',
    shippingCents: 1490,
    stage: 'em_transito',
    stageStep: 5,
    createdAt: '10/12/2026',
    dispatchedAt: '12/12/2026',
    estimatedOrDeliveredAt: 'Prev. 16/12/2026',
    trackingCode: 'ME-BR88412091',
    trackingEvents: [
      {
        id: 'ev-2041-4',
        dateTime: '14/12/2026 09:42',
        title: 'Objeto saiu para entrega ao destinatário',
        location: 'Unidade de Distribuição · São Paulo / SP',
        detail: 'Em rota com o entregador local. Tenha alguém disponível no endereço.',
      },
      {
        id: 'ev-2041-3',
        dateTime: '13/12/2026 21:15',
        title: 'Objeto em transferência - por favor aguarde',
        location: 'Centro Logístico · Cajamar / SP',
        detail: 'De Cajamar / SP para Unidade de Distribuição São Paulo / SP',
      },
      {
        id: 'ev-2041-2',
        dateTime: '12/12/2026 18:30',
        title: 'Objeto recebido no centro de triagem',
        location: 'Hub Regional · Varginha / MG',
      },
      {
        id: 'ev-2041-1',
        dateTime: '12/12/2026 11:08',
        title: 'Objeto postado',
        location: 'Agência de Coleta · Varginha / MG',
      },
    ],
  },
  {
    id: 'del-2042',
    orderCode: 'PED-2042',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Rafael C.',
    cityUf: 'Curitiba / PR',
    tier: 'reserva',
    planName: 'Edição Reserva',
    itemsSummary: '500g Microlote + Filtro V60',
    carrier: 'Correios SEDEX',
    shippingCents: 1690,
    stage: 'entregue',
    stageStep: 6,
    createdAt: '09/12/2026',
    dispatchedAt: '10/12/2026',
    estimatedOrDeliveredAt: 'Entregue 12/12/2026',
    trackingCode: 'ME-BR88412990',
    trackingEvents: [
      {
        id: 'ev-2042-4',
        dateTime: '12/12/2026 14:18',
        title: 'Objeto entregue ao destinatário',
        location: 'CDD Água Verde · Curitiba / PR',
        detail: 'Recebido no endereço cadastrado.',
      },
      {
        id: 'ev-2042-3',
        dateTime: '12/12/2026 08:25',
        title: 'Objeto saiu para entrega ao destinatário',
        location: 'CDD Água Verde · Curitiba / PR',
      },
      {
        id: 'ev-2042-2',
        dateTime: '11/12/2026 16:40',
        title: 'Objeto em transferência - por favor aguarde',
        location: 'CTE Curitiba · Curitiba / PR',
        detail: 'De Belo Horizonte / MG para Curitiba / PR',
      },
      {
        id: 'ev-2042-1',
        dateTime: '10/12/2026 13:52',
        title: 'Objeto postado',
        location: 'AC Varginha · Varginha / MG',
      },
    ],
  },
  {
    id: 'del-2046',
    orderCode: 'PED-2046',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Camila T.',
    cityUf: 'Campinas / SP',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    itemsSummary: '250g Grão Torrado + Ficha Sensorial',
    carrier: 'Jadlog .Package',
    shippingCents: 1390,
    stage: 'falta_insumo',
    stageStep: 2,
    createdAt: '14/12/2026',
    estimatedOrDeliveredAt: 'Aguardando reposição',
    blockedSku: 'INS-GRAO-250',
    stockAlert:
      'Lote de grão torrado Bourbon Amarelo abaixo do mínimo. Produção pausada no estágio 2.',
  },
  {
    id: 'del-2047',
    orderCode: 'PED-2047',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Aline B.',
    cityUf: 'Vitória / ES',
    tier: 'reserva',
    planName: 'Edição Reserva',
    itemsSummary: '500g Microlote + Filtro V60',
    carrier: 'Correios PAC',
    shippingCents: 1690,
    stage: 'falta_insumo',
    stageStep: 2,
    createdAt: '14/12/2026',
    estimatedOrDeliveredAt: 'Aguardando reposição',
    blockedSku: 'INS-CX-RES',
    stockAlert:
      'Caixa rígida Edição Reserva com saldo zerado no estoque central.',
  },
  {
    id: 'del-2048',
    orderCode: 'PED-2048',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Patrícia G.',
    cityUf: 'Salvador / BA',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    itemsSummary: '250g Grão Torrado + Ficha Sensorial',
    carrier: 'Correios PAC',
    shippingCents: 2150,
    stage: 'etiqueta',
    stageStep: 4,
    createdAt: '13/12/2026',
    estimatedOrDeliveredAt: 'Prev. 21/12/2026',
    trackingCode: 'ME-BR88430112',
  },
  {
    id: 'del-2049',
    orderCode: 'PED-2049',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Beatriz D.',
    cityUf: 'Florianópolis / SC',
    tier: 'reserva',
    planName: 'Edição Reserva',
    itemsSummary: '500g Microlote + Filtro V60',
    carrier: 'Jadlog .Package',
    shippingCents: 1620,
    stage: 'confeccao',
    stageStep: 3,
    createdAt: '13/12/2026',
    estimatedOrDeliveredAt: 'Prev. 19/12/2026',
  },
  {
    id: 'del-2050',
    orderCode: 'PED-2050',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Daniel O.',
    cityUf: 'Porto Alegre / RS',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    itemsSummary: '250g Grão Torrado + Ficha Sensorial',
    carrier: 'Jadlog .Package',
    shippingCents: 1790,
    stage: 'pedido_feito',
    stageStep: 1,
    createdAt: '14/12/2026',
    estimatedOrDeliveredAt: 'Prev. 22/12/2026',
  },
  {
    id: 'del-2034',
    orderCode: 'PED-2034',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Juliana P.',
    cityUf: 'Brasília / DF',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    itemsSummary: '250g Grão Torrado + Ficha Sensorial',
    carrier: 'Correios SEDEX',
    shippingCents: 1690,
    stage: 'em_transito',
    stageStep: 5,
    createdAt: '08/12/2026',
    dispatchedAt: '10/12/2026',
    estimatedOrDeliveredAt: 'Prev. 15/12/2026',
    trackingCode: 'ME-BR88390041',
    trackingEvents: [
      {
        id: 'ev-2034-3',
        dateTime: '13/12/2026 22:10',
        title: 'Objeto em transferência - por favor aguarde',
        location: 'CTE Brasília · Brasília / DF',
        detail: 'De Belo Horizonte / MG para Brasília / DF',
      },
      {
        id: 'ev-2034-2',
        dateTime: '11/12/2026 19:05',
        title: 'Objeto encaminhado para centro de tratamento',
        location: 'CTE Belo Horizonte · Belo Horizonte / MG',
      },
      {
        id: 'ev-2034-1',
        dateTime: '10/12/2026 15:20',
        title: 'Objeto postado',
        location: 'AC Varginha · Varginha / MG',
      },
    ],
  },
  {
    id: 'del-2029',
    orderCode: 'PED-2029',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Bruno V.',
    cityUf: 'Rio de Janeiro / RJ',
    tier: 'reserva',
    planName: 'Edição Reserva',
    itemsSummary: '500g Microlote + Filtro V60',
    carrier: 'Correios SEDEX',
    shippingCents: 1750,
    stage: 'entregue',
    stageStep: 6,
    createdAt: '05/12/2026',
    dispatchedAt: '06/12/2026',
    estimatedOrDeliveredAt: 'Entregue 08/12/2026',
    trackingCode: 'ME-BR88351009',
    trackingEvents: [
      {
        id: 'ev-2029-4',
        dateTime: '08/12/2026 11:34',
        title: 'Objeto entregue ao destinatário',
        location: 'CDD Botafogo · Rio de Janeiro / RJ',
      },
      {
        id: 'ev-2029-3',
        dateTime: '08/12/2026 07:50',
        title: 'Objeto saiu para entrega ao destinatário',
        location: 'CDD Botafogo · Rio de Janeiro / RJ',
      },
      {
        id: 'ev-2029-2',
        dateTime: '07/12/2026 15:12',
        title: 'Objeto em transferência - por favor aguarde',
        location: 'CTE Benfica · Rio de Janeiro / RJ',
      },
      {
        id: 'ev-2029-1',
        dateTime: '06/12/2026 14:00',
        title: 'Objeto postado',
        location: 'AC Varginha · Varginha / MG',
      },
    ],
  },
  {
    id: 'del-2051',
    orderCode: 'PED-2051',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Mariana K.',
    cityUf: 'Belo Horizonte / MG',
    tier: 'reserva',
    planName: 'Edição Reserva',
    itemsSummary: '500g Microlote + Filtro V60',
    carrier: 'Jadlog .Package',
    shippingCents: 1550,
    stage: 'confeccao',
    stageStep: 3,
    createdAt: '13/12/2026',
    estimatedOrDeliveredAt: 'Prev. 18/12/2026',
  },
  {
    id: 'del-1988',
    orderCode: 'PED-1988',
    cycle: 'Ciclo 11/2026',
    subscriberName: 'Eduardo L.',
    cityUf: 'Recife / PE',
    tier: 'reserva',
    planName: 'Edição Reserva',
    itemsSummary: '500g Microlote + Filtro V60',
    carrier: 'Correios PAC',
    shippingCents: 2290,
    stage: 'entregue',
    stageStep: 6,
    createdAt: '15/11/2026',
    dispatchedAt: '17/11/2026',
    estimatedOrDeliveredAt: 'Entregue 21/11/2026',
    trackingCode: 'ME-BR87209112',
    trackingEvents: [
      {
        id: 'ev-1988-3',
        dateTime: '21/11/2026 16:05',
        title: 'Objeto entregue ao destinatário',
        location: 'CDD Boa Viagem · Recife / PE',
      },
      {
        id: 'ev-1988-2',
        dateTime: '21/11/2026 08:12',
        title: 'Objeto saiu para entrega ao destinatário',
        location: 'CDD Boa Viagem · Recife / PE',
      },
      {
        id: 'ev-1988-1',
        dateTime: '17/11/2026 11:45',
        title: 'Objeto postado',
        location: 'AC Varginha · Varginha / MG',
      },
    ],
  },
  {
    id: 'del-1981',
    orderCode: 'PED-1981',
    cycle: 'Ciclo 11/2026',
    subscriberName: 'Camila T.',
    cityUf: 'Campinas / SP',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    itemsSummary: '250g Grão Torrado + Ficha Sensorial',
    carrier: 'Jadlog .Package',
    shippingCents: 1390,
    stage: 'entregue',
    stageStep: 6,
    createdAt: '14/11/2026',
    dispatchedAt: '15/11/2026',
    estimatedOrDeliveredAt: 'Entregue 18/11/2026',
    trackingCode: 'ME-BR87180044',
    trackingEvents: [
      {
        id: 'ev-1981-3',
        dateTime: '18/11/2026 13:20',
        title: 'Objeto entregue ao destinatário',
        location: 'Unidade Campinas · Campinas / SP',
      },
      {
        id: 'ev-1981-2',
        dateTime: '18/11/2026 07:45',
        title: 'Objeto saiu para entrega ao destinatário',
        location: 'Unidade Campinas · Campinas / SP',
      },
      {
        id: 'ev-1981-1',
        dateTime: '15/11/2026 10:30',
        title: 'Objeto postado',
        location: 'Agência de Coleta · Varginha / MG',
      },
    ],
  },
  {
    id: 'del-1975',
    orderCode: 'PED-1975',
    cycle: 'Ciclo 11/2026',
    subscriberName: 'Fernanda A.',
    cityUf: 'Porto Alegre / RS',
    tier: 'reserva',
    planName: 'Edição Reserva',
    itemsSummary: '500g Microlote + Filtro V60',
    carrier: 'Jadlog .Package',
    shippingCents: 1890,
    stage: 'entregue',
    stageStep: 6,
    createdAt: '12/11/2026',
    dispatchedAt: '13/11/2026',
    estimatedOrDeliveredAt: 'Entregue 17/11/2026',
    trackingCode: 'ME-BR87148870',
    trackingEvents: [
      {
        id: 'ev-1975-3',
        dateTime: '17/11/2026 15:10',
        title: 'Objeto entregue ao destinatário',
        location: 'Unidade Porto Alegre · Porto Alegre / RS',
      },
      {
        id: 'ev-1975-2',
        dateTime: '17/11/2026 08:05',
        title: 'Objeto saiu para entrega ao destinatário',
        location: 'Unidade Porto Alegre · Porto Alegre / RS',
      },
      {
        id: 'ev-1975-1',
        dateTime: '13/11/2026 14:22',
        title: 'Objeto postado',
        location: 'Agência de Coleta · Varginha / MG',
      },
    ],
  },
  {
    id: 'del-1962',
    orderCode: 'PED-1962',
    cycle: 'Ciclo 11/2026',
    subscriberName: 'Marina S.',
    cityUf: 'São Paulo / SP',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    itemsSummary: '250g Grão Torrado + Ficha Sensorial',
    carrier: 'Jadlog .Package',
    shippingCents: 1490,
    stage: 'entregue',
    stageStep: 6,
    createdAt: '10/11/2026',
    dispatchedAt: '11/11/2026',
    estimatedOrDeliveredAt: 'Entregue 14/11/2026',
    trackingCode: 'ME-BR87104422',
    trackingEvents: [
      {
        id: 'ev-1962-3',
        dateTime: '14/11/2026 10:50',
        title: 'Objeto entregue ao destinatário',
        location: 'Unidade São Paulo · São Paulo / SP',
      },
      {
        id: 'ev-1962-2',
        dateTime: '14/11/2026 07:30',
        title: 'Objeto saiu para entrega ao destinatário',
        location: 'Unidade São Paulo · São Paulo / SP',
      },
      {
        id: 'ev-1962-1',
        dateTime: '11/11/2026 12:15',
        title: 'Objeto postado',
        location: 'Agência de Coleta · Varginha / MG',
      },
    ],
  },
]
