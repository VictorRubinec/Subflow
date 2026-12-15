import type { ReviewPhoto } from '@/features/reviews/data/mock-reviews'

export type ComplaintStatus =
  | 'aberto'
  | 'em_analise'
  | 'aguardando_cliente'
  | 'resolvido'
  | 'recusado'

export type ComplaintReason =
  | 'atraso'
  | 'avaria'
  | 'item_incorreto'
  | 'cobranca'
  | 'outro'

export type ComplaintPriority = 'alta' | 'media' | 'baixa'

export type ComplaintResolutionAction =
  | 'reenvio'
  | 'credito'
  | 'estorno'
  | 'reenviar_cobranca'
  | 'resposta'
  | 'recusar'

export interface ComplaintMessage {
  id: string
  author: 'cliente' | 'clube'
  text: string
  dateTime: string
}

export interface Complaint {
  id: string
  protocol: string
  createdAt: string
  subscriberName: string
  cityUf: string
  orderCode?: string
  reason: ComplaintReason
  priority: ComplaintPriority
  status: ComplaintStatus
  description: string
  photos?: ReviewPhoto[]
  messages: ComplaintMessage[]
  resolutionAction?: ComplaintResolutionAction
  resolutionAmountCents?: number
  resolutionNote?: string
  replacementOrderCode?: string
  resolvedAt?: string
  source: 'portal' | 'entrega' | 'avaliacao'
}

export const COMPLAINT_REASON_LABELS: Record<ComplaintReason, string> = {
  atraso: 'Atraso na entrega',
  avaria: 'Produto avariado',
  item_incorreto: 'Item incorreto',
  cobranca: 'Cobrança / Fatura',
  outro: 'Outro',
}

export const COMPLAINT_PRIORITY_LABELS: Record<ComplaintPriority, string> = {
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
}

export const COMPLAINT_RESOLUTION_LABELS: Record<
  ComplaintResolutionAction,
  string
> = {
  reenvio: 'Reenvio de pedido (reposição)',
  credito: 'Crédito no próximo ciclo',
  estorno: 'Estorno financeiro',
  reenviar_cobranca: 'Reenvio de cobrança / Pix',
  resposta: 'Orientação e encerramento',
  recusar: 'Reclamação improcedente',
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value
  if (/[",;\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}

export function buildComplaintsCsv(rows: readonly Complaint[]): string {
  const header = [
    'Protocolo',
    'Data',
    'Assinante',
    'Cidade/UF',
    'Pedido',
    'Motivo',
    'Prioridade',
    'Status',
    'Descricao',
    'Tratativa',
    'Resolucao',
  ]

  const statusLabels: Record<ComplaintStatus, string> = {
    aberto: 'Em aberto',
    em_analise: 'Em análise',
    aguardando_cliente: 'Aguardando cliente',
    resolvido: 'Resolvido',
    recusado: 'Recusada',
  }

  const lines = rows.map((c) =>
    [
      c.protocol,
      c.createdAt,
      c.subscriberName,
      c.cityUf,
      c.orderCode ?? '—',
      COMPLAINT_REASON_LABELS[c.reason],
      COMPLAINT_PRIORITY_LABELS[c.priority],
      statusLabels[c.status],
      c.description,
      c.resolutionAction ? COMPLAINT_RESOLUTION_LABELS[c.resolutionAction] : '—',
      c.resolutionNote ?? '—',
    ]
      .map(escapeCsvCell)
      .join(';')
  )

  return [header.map(escapeCsvCell).join(';'), ...lines].join('\n')
}

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'cmp-1',
    protocol: 'REC-1018',
    createdAt: '14/12/2026',
    subscriberName: 'Camila T.',
    cityUf: 'Campinas / SP',
    orderCode: 'PED-2046',
    reason: 'atraso',
    priority: 'alta',
    status: 'aberto',
    description:
      'Meu pedido do ciclo de dezembro foi cobrado hoje cedo, mas ainda não recebi código de rastreio. Gostaria de saber se vai atrasar.',
    messages: [
      {
        id: 'm-1018-1',
        author: 'cliente',
        text: 'Meu pedido do ciclo de dezembro foi cobrado hoje cedo, mas ainda não recebi código de rastreio. Gostaria de saber se vai atrasar.',
        dateTime: '14/12/2026 10:15',
      },
    ],
    source: 'portal',
  },
  {
    id: 'cmp-2',
    protocol: 'REC-1017',
    createdAt: '13/12/2026',
    subscriberName: 'Lucas M.',
    cityUf: 'Belo Horizonte / MG',
    orderCode: 'PED-2043',
    reason: 'cobranca',
    priority: 'alta',
    status: 'aberto',
    description:
      'Já liberei o limite do meu cartão, mas apareceu mensagem de pagamento pendente no meu e-mail. Podem tentar cobrar de novo ou me mandar um Pix?',
    messages: [
      {
        id: 'm-1017-1',
        author: 'cliente',
        text: 'Já liberei o limite do meu cartão, mas apareceu mensagem de pagamento pendente no meu e-mail. Podem tentar cobrar de novo ou me mandar um Pix?',
        dateTime: '13/12/2026 16:40',
      },
    ],
    source: 'portal',
  },
  {
    id: 'cmp-3',
    protocol: 'REC-1016',
    createdAt: '12/12/2026',
    subscriberName: 'Fernanda A.',
    cityUf: 'Porto Alegre / RS',
    orderCode: 'PED-2044',
    reason: 'cobranca',
    priority: 'media',
    status: 'aguardando_cliente',
    description:
      'Não consegui pagar o Pix a tempo porque o link expirou ontem. Como faço para gerar outro?',
    messages: [
      {
        id: 'm-1016-1',
        author: 'cliente',
        text: 'Não consegui pagar o Pix a tempo porque o link expirou ontem. Como faço para gerar outro?',
        dateTime: '12/12/2026 11:20',
      },
      {
        id: 'm-1016-2',
        author: 'clube',
        text: 'Olá, Fernanda! Você prefere receber o novo link Pix por e-mail ou WhatsApp cadastrado?',
        dateTime: '12/12/2026 14:05',
      },
    ],
    source: 'portal',
  },
  {
    id: 'cmp-4',
    protocol: 'REC-1015',
    createdAt: '10/12/2026',
    subscriberName: 'Marina S.',
    cityUf: 'São Paulo / SP',
    orderCode: 'PED-2041',
    reason: 'atraso',
    priority: 'media',
    status: 'em_analise',
    description:
      'O rastreio ficou parado em Cajamar desde ontem à noite. Conseguem confirmar se chega até sexta-feira?',
    messages: [
      {
        id: 'm-1015-1',
        author: 'cliente',
        text: 'O rastreio ficou parado em Cajamar desde ontem à noite. Conseguem confirmar se chega até sexta-feira?',
        dateTime: '10/12/2026 19:30',
      },
    ],
    source: 'entrega',
  },
  {
    id: 'cmp-5',
    protocol: 'REC-1014',
    createdAt: '17/11/2026',
    subscriberName: 'Lucas M.',
    cityUf: 'Belo Horizonte / MG',
    orderCode: 'PED-1968',
    reason: 'avaria',
    priority: 'media',
    status: 'resolvido',
    description:
      'A caixa externa chegou bem amassada na entrega de hoje. O pacote interno não rasgou, mas achei importante avisar.',
    photos: [
      {
        id: 'cmp-ph-1014',
        url: `${import.meta.env.BASE_URL}reviews/cafe-pacote.svg`,
        caption: 'Foto da embalagem recebida',
      },
    ],
    messages: [
      {
        id: 'm-1014-1',
        author: 'cliente',
        text: 'A caixa externa chegou bem amassada na entrega de hoje. O pacote interno não rasgou, mas achei importante avisar.',
        dateTime: '17/11/2026 15:10',
      },
      {
        id: 'm-1014-2',
        author: 'clube',
        text: 'Obrigado por enviar a foto, Lucas! Aplicamos R$ 15,00 de crédito no seu próximo ciclo e reforçamos a proteção com a transportadora.',
        dateTime: '18/11/2026 09:40',
      },
    ],
    resolutionAction: 'credito',
    resolutionAmountCents: 1500,
    resolutionNote:
      'Crédito de R$ 15,00 aplicado no próximo ciclo e alerta enviado à transportadora.',
    resolvedAt: '18/11/2026',
    source: 'avaliacao',
  },
  {
    id: 'cmp-6',
    protocol: 'REC-1013',
    createdAt: '28/10/2026',
    subscriberName: 'Patrícia G.',
    cityUf: 'Salvador / BA',
    orderCode: 'PED-1910',
    reason: 'atraso',
    priority: 'baixa',
    status: 'resolvido',
    description:
      'Minha entrega atrasou 2 dias em relação ao prazo que apareceu quando assinei.',
    messages: [
      {
        id: 'm-1013-1',
        author: 'cliente',
        text: 'Minha entrega atrasou 2 dias em relação ao prazo que apareceu quando assinei.',
        dateTime: '28/10/2026 18:00',
      },
      {
        id: 'm-1013-2',
        author: 'clube',
        text: 'Pedimos desculpas pelo atraso na rota regional. Confirmamos que o pacote foi entregue hoje às 14h.',
        dateTime: '29/10/2026 14:30',
      },
    ],
    resolutionAction: 'resposta',
    resolutionNote: 'Pedido entregue e cliente confirmou o recebimento.',
    resolvedAt: '29/10/2026',
    source: 'avaliacao',
  },
  {
    id: 'cmp-7',
    protocol: 'REC-1012',
    createdAt: '16/10/2026',
    subscriberName: 'Henrique F.',
    cityUf: 'Ribeirão Preto / SP',
    orderCode: 'PED-1860',
    reason: 'item_incorreto',
    priority: 'alta',
    status: 'resolvido',
    description:
      'Assinei a opção de grãos inteiros, mas recebi café moído neste mês. Podem trocar para mim?',
    photos: [
      {
        id: 'cmp-ph-1012',
        url: `${import.meta.env.BASE_URL}reviews/cafe-microlote.svg`,
        caption: 'Pacote recebido incorretamente',
      },
    ],
    messages: [
      {
        id: 'm-1012-1',
        author: 'cliente',
        text: 'Assinei a opção de grãos inteiros, mas recebi café moído neste mês. Podem trocar para mim?',
        dateTime: '16/10/2026 13:05',
      },
      {
        id: 'm-1012-2',
        author: 'clube',
        text: 'Desculpe pelo engano, Henrique! Já geramos o reenvio do pacote em grãos inteiros sem custo.',
        dateTime: '17/10/2026 10:15',
      },
    ],
    resolutionAction: 'reenvio',
    replacementOrderCode: 'PED-REP-1860',
    resolutionNote:
      'Gerado pedido de reposição em grãos inteiros sem custo adicional.',
    resolvedAt: '17/10/2026',
    source: 'avaliacao',
  },
  {
    id: 'cmp-8',
    protocol: 'REC-1011',
    createdAt: '09/10/2026',
    subscriberName: 'Gustavo N.',
    cityUf: 'Goiânia / GO',
    reason: 'outro',
    priority: 'baixa',
    status: 'recusado',
    description:
      'Quero estorno do mês passado porque não abri a caixa a tempo de tomar antes de viajar.',
    messages: [
      {
        id: 'm-1011-1',
        author: 'cliente',
        text: 'Quero estorno do mês passado porque não abri a caixa a tempo de tomar antes de viajar.',
        dateTime: '09/10/2026 10:20',
      },
      {
        id: 'm-1011-2',
        author: 'clube',
        text: 'Olá, Gustavo. Como o pedido foi entregue dentro do prazo e sem avaria, não é possível estornar após 30 dias, mas você pode pausar os próximos ciclos quando viajar.',
        dateTime: '09/10/2026 15:00',
      },
    ],
    resolutionAction: 'recusar',
    resolutionNote:
      'Entrega realizada dentro do prazo e fora da janela de devolução de 7 dias.',
    resolvedAt: '09/10/2026',
    source: 'portal',
  },
]
