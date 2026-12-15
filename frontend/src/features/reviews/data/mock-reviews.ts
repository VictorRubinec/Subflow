import {
  TIER_LABELS,
  type SubscriberTier,
} from '@/features/subscribers/data/mock-subscribers'

export interface ReviewPhoto {
  id: string
  url: string
  caption: string
}

export interface Review {
  id: string
  orderCode: string
  cycle: string
  subscriberName: string
  cityUf: string
  tier: SubscriberTier
  planName: string
  rating: 1 | 2 | 3 | 4 | 5
  date: string
  comment: string
  photos?: ReviewPhoto[]
  partnerReply?: string
  repliedAt?: string
  highlighted?: boolean
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value
  if (/[",;\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}

export function buildReviewsCsv(rows: readonly Review[]): string {
  const header = [
    'Pedido',
    'Ciclo',
    'Assinante',
    'Cidade/UF',
    'Nivel',
    'Plano',
    'Nota',
    'Data',
    'Comentario',
    'Resposta Parceiro',
  ]

  const lines = rows.map((rev) =>
    [
      rev.orderCode,
      rev.cycle,
      rev.subscriberName,
      rev.cityUf,
      TIER_LABELS[rev.tier],
      rev.planName,
      `${rev.rating},0`,
      rev.date,
      rev.comment,
      rev.partnerReply ?? '—',
    ]
      .map(escapeCsvCell)
      .join(';')
  )

  return [header.map(escapeCsvCell).join(';'), ...lines].join('\n')
}

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-2042',
    orderCode: 'PED-2042',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Rafael C.',
    cityUf: 'Curitiba / PR',
    tier: 'reserva',
    planName: 'Edição Reserva',
    rating: 5,
    date: '13/12/2026',
    comment:
      'Microlote do Sul de Minas excelente, melhor ciclo até agora.',
    photos: [
      {
        id: 'ph-2042-1',
        url: `${import.meta.env.BASE_URL}reviews/cafe-microlote.svg`,
        caption: 'Embalagem e grãos do microlote',
      },
      {
        id: 'ph-2042-2',
        url: `${import.meta.env.BASE_URL}reviews/cafe-extracao.svg`,
        caption: 'Extração no método V60',
      },
    ],
    partnerReply:
      'Obrigado pelo retorno, Rafael! Esse microlote foi torrado especialmente para a Edição Reserva.',
    repliedAt: '13/12/2026',
    highlighted: true,
  },
  {
    id: 'rev-2029',
    orderCode: 'PED-2029',
    cycle: 'Ciclo 12/2026',
    subscriberName: 'Bruno V.',
    cityUf: 'Rio de Janeiro / RJ',
    tier: 'reserva',
    planName: 'Edição Reserva',
    rating: 4,
    date: '09/12/2026',
    comment:
      'Boleto compensou rápido e o café veio com torra recente.',
    photos: [
      {
        id: 'ph-2029-1',
        url: `${import.meta.env.BASE_URL}reviews/cafe-pacote.svg`,
        caption: 'Caixa recebida lacrada',
      },
    ],
  },
  {
    id: 'rev-1988',
    orderCode: 'PED-1988',
    cycle: 'Ciclo 11/2026',
    subscriberName: 'Eduardo L.',
    cityUf: 'Recife / PE',
    tier: 'reserva',
    planName: 'Edição Reserva',
    rating: 5,
    date: '22/11/2026',
    comment:
      'Pausei por viagem, mas volto no próximo ciclo.',
    partnerReply:
      'Ficamos felizes em saber, Eduardo. Quando quiser retomar, estaremos por aqui!',
    repliedAt: '23/11/2026',
  },
  {
    id: 'rev-1981',
    orderCode: 'PED-1981',
    cycle: 'Ciclo 11/2026',
    subscriberName: 'Camila T.',
    cityUf: 'Campinas / SP',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    rating: 5,
    date: '20/11/2026',
    comment:
      'Assino há meses e sempre vem bem embalado.',
    photos: [
      {
        id: 'ph-1981-1',
        url: `${import.meta.env.BASE_URL}reviews/cafe-pacote.svg`,
        caption: 'Pacote protegido na entrega',
      },
    ],
    highlighted: true,
  },
  {
    id: 'rev-1962',
    orderCode: 'PED-1962',
    cycle: 'Ciclo 11/2026',
    subscriberName: 'Marina S.',
    cityUf: 'São Paulo / SP',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    rating: 5,
    date: '18/11/2026',
    comment:
      'Torra fresca e embalagem impecável. Chegou antes do prazo previsto.',
    photos: [
      {
        id: 'ph-1962-1',
        url: `${import.meta.env.BASE_URL}reviews/cafe-pacote.svg`,
        caption: 'Pacote aberto com ficha sensorial',
      },
      {
        id: 'ph-1962-2',
        url: `${import.meta.env.BASE_URL}reviews/cafe-extracao.svg`,
        caption: 'Primeiro preparo da manhã',
      },
    ],
    partnerReply:
      'Que ótimo saber, Marina! Agradecemos pela confiança no clube.',
    repliedAt: '19/11/2026',
    highlighted: true,
  },
  {
    id: 'rev-2008',
    orderCode: 'PED-2008',
    cycle: 'Ciclo 11/2026',
    subscriberName: 'Beatriz D.',
    cityUf: 'Florianópolis / SC',
    tier: 'reserva',
    planName: 'Edição Reserva',
    rating: 5,
    date: '30/11/2026',
    comment: 'Excelente curadoria mensal.',
  },
  {
    id: 'rev-1991',
    orderCode: 'PED-1991',
    cycle: 'Ciclo 11/2026',
    subscriberName: 'Aline B.',
    cityUf: 'Vitória / ES',
    tier: 'reserva',
    planName: 'Edição Reserva',
    rating: 5,
    date: '25/11/2026',
    comment: 'Grãos muito aromáticos e entrega pontual.',
  },
  {
    id: 'rev-1968',
    orderCode: 'PED-1968',
    cycle: 'Ciclo 11/2026',
    subscriberName: 'Lucas M.',
    cityUf: 'Belo Horizonte / MG',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    rating: 4,
    date: '16/11/2026',
    comment:
      'Café ótimo, só a caixa externa chegou um pouco amassada.',
    partnerReply:
      'Obrigado por avisar, Lucas. Já reforçamos a proteção externa com a transportadora.',
    repliedAt: '17/11/2026',
  },
  {
    id: 'rev-1931',
    orderCode: 'PED-1931',
    cycle: 'Ciclo 11/2026',
    subscriberName: 'Gustavo N.',
    cityUf: 'Goiânia / GO',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    rating: 4,
    date: '10/11/2026',
    comment: 'Bom custo-benefício.',
  },
  {
    id: 'rev-1910',
    orderCode: 'PED-1910',
    cycle: 'Ciclo 10/2026',
    subscriberName: 'Patrícia G.',
    cityUf: 'Salvador / BA',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    rating: 3,
    date: '28/10/2026',
    comment:
      'O café chegou com atraso de 2 dias na transportadora, mas a qualidade compensou.',
  },
  {
    id: 'rev-1884',
    orderCode: 'PED-1884',
    cycle: 'Ciclo 10/2026',
    subscriberName: 'Marina S.',
    cityUf: 'São Paulo / SP',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    rating: 5,
    date: '19/10/2026',
    comment: 'Notas sensoriais bem fiéis à ficha de degustação.',
  },
  {
    id: 'rev-1860',
    orderCode: 'PED-1860',
    cycle: 'Ciclo 10/2026',
    subscriberName: 'Henrique F.',
    cityUf: 'Ribeirão Preto / SP',
    tier: 'essencial',
    planName: 'Clube Café Especial',
    rating: 2,
    date: '15/10/2026',
    comment:
      'Recebi moído em vez de grãos inteiros neste ciclo.',
    partnerReply:
      'Pedimos desculpas pelo erro na separação, Henrique. Reenviamos o pacote correto sem custo.',
    repliedAt: '16/10/2026',
  },
]
