export type FinanceTxType = 'assinatura' | 'saque' | 'taxa' | 'estorno'
export type FinanceTxStatus = 'liquidado' | 'a_liberar' | 'processando'
export type FinanceRange = 'week' | 'month' | '3m' | '6m' | '1y'

export interface FinanceTransaction {
  id: string
  code: string
  dateTime: string
  description: string
  type: FinanceTxType
  method: string
  orderCode?: string
  grossCents: number
  feeCents: number
  netCents: number
  status: FinanceTxStatus
}

export interface FinanceSeriesPoint {
  short: string
  label: string
  gross: number
  net: number
  fees: number
}

export interface MonthlyCashflowPoint {
  month: string
  entradas: number
  saidas: number
}

export const INITIAL_AVAILABLE_BALANCE_CENTS = 1842050 // R$ 18.420,50
export const INITIAL_PENDING_BALANCE_CENTS = 1646970 // R$ 16.469,70

export const FINANCE_TX_TYPE_LABELS: Record<FinanceTxType, string> = {
  assinatura: 'Assinatura',
  saque: 'Saque',
  taxa: 'Taxa',
  estorno: 'Estorno',
}

export const INITIAL_FINANCE_TRANSACTIONS: FinanceTransaction[] = [
  {
    id: 'fin-1',
    code: 'FIN-9048',
    dateTime: '14/12/2026 16:40',
    description: 'Ciclo 12/2026 · Edição Reserva (Marina S.)',
    type: 'assinatura',
    method: 'Pix Recorrente',
    orderCode: 'PED-2048',
    grossCents: 13990,
    feeCents: 1200,
    netCents: 12790,
    status: 'liquidado',
  },
  {
    id: 'fin-2',
    code: 'FIN-9047',
    dateTime: '14/12/2026 14:15',
    description: 'Ciclo 12/2026 · Clube Café Especial (Lucas M.)',
    type: 'assinatura',
    method: 'Cartão de Crédito',
    orderCode: 'PED-2047',
    grossCents: 7990,
    feeCents: 949,
    netCents: 7041,
    status: 'a_liberar',
  },
  {
    id: 'fin-3',
    code: 'FIN-9046',
    dateTime: '13/12/2026 18:05',
    description: 'Transferência Pix · Banco Itaú (CC 88421-0)',
    type: 'saque',
    method: 'Pix D+0',
    grossCents: -950000,
    feeCents: 0,
    netCents: -950000,
    status: 'liquidado',
  },
  {
    id: 'fin-4',
    code: 'FIN-9045',
    dateTime: '12/12/2026 11:22',
    description: 'Ciclo 12/2026 · Edição Reserva (Camila R.)',
    type: 'assinatura',
    method: 'Cartão de Crédito',
    orderCode: 'PED-2045',
    grossCents: 13990,
    feeCents: 1958,
    netCents: 12032,
    status: 'a_liberar',
  },
  {
    id: 'fin-5',
    code: 'FIN-9044',
    dateTime: '11/12/2026 09:50',
    description: 'Ciclo 12/2026 · Clube Café Especial (Rafael C.)',
    type: 'assinatura',
    method: 'Pix Recorrente',
    orderCode: 'PED-2042',
    grossCents: 7990,
    feeCents: 799,
    netCents: 7191,
    status: 'liquidado',
  },
  {
    id: 'fin-6',
    code: 'FIN-9043',
    dateTime: '10/12/2026 17:30',
    description: 'Emissão de etiquetas em lote (Melhor Envio)',
    type: 'taxa',
    method: 'Saldo em conta',
    grossCents: -41200,
    feeCents: 0,
    netCents: -41200,
    status: 'liquidado',
  },
  {
    id: 'fin-7',
    code: 'FIN-9042',
    dateTime: '09/12/2026 15:10',
    description: 'Estorno parcial · Protocolo REC-1015',
    type: 'estorno',
    method: 'Cartão de Crédito',
    grossCents: -3500,
    feeCents: 0,
    netCents: -3500,
    status: 'liquidado',
  },
  {
    id: 'fin-8',
    code: 'FIN-9041',
    dateTime: '08/12/2026 10:05',
    description: 'Ciclo 12/2026 · Lote de 28 boletos compensados',
    type: 'assinatura',
    method: 'Boleto Bancário',
    grossCents: 263720,
    feeCents: 31646,
    netCents: 232074,
    status: 'liquidado',
  },
  {
    id: 'fin-9',
    code: 'FIN-9040',
    dateTime: '05/12/2026 16:20',
    description: 'Transferência Pix · Banco Itaú (CC 88421-0)',
    type: 'saque',
    method: 'Pix D+0',
    grossCents: -1200000,
    feeCents: 0,
    netCents: -1200000,
    status: 'liquidado',
  },
  {
    id: 'fin-10',
    code: 'FIN-9039',
    dateTime: '03/12/2026 13:45',
    description: 'Ciclo 12/2026 · Lote Cartão Recorrente (142 faturas)',
    type: 'assinatura',
    method: 'Cartão de Crédito',
    grossCents: 1482000,
    feeCents: 207480,
    netCents: 1274520,
    status: 'a_liberar',
  },
  {
    id: 'fin-11',
    code: 'FIN-9038',
    dateTime: '01/12/2026 09:12',
    description: 'Ciclo 12/2026 · Lote Pix Recorrente (96 faturas)',
    type: 'assinatura',
    method: 'Pix Recorrente',
    grossCents: 1094000,
    feeCents: 119246,
    netCents: 974754,
    status: 'liquidado',
  },
  {
    id: 'fin-12',
    code: 'FIN-9037',
    dateTime: '28/11/2026 18:00',
    description: 'Transferência Pix · Banco Itaú (CC 88421-0)',
    type: 'saque',
    method: 'Pix D+0',
    grossCents: -1450000,
    feeCents: 0,
    netCents: -1450000,
    status: 'liquidado',
  },
]

export const FINANCE_SERIES_BY_RANGE: Record<
  FinanceRange,
  {
    deltaText: string
    points: FinanceSeriesPoint[]
  }
> = {
  week: {
    deltaText: '+6,4% vs. semana anterior',
    points: [
      { short: 'Seg', label: '08/12 (Seg)', gross: 4820, net: 4145, fees: 675 },
      { short: 'Ter', label: '09/12 (Ter)', gross: 5340, net: 4592, fees: 748 },
      { short: 'Qua', label: '10/12 (Qua)', gross: 5910, net: 5083, fees: 827 },
      { short: 'Qui', label: '11/12 (Qui)', gross: 6280, net: 5401, fees: 879 },
      { short: 'Sex', label: '12/12 (Sex)', gross: 6690, net: 5753, fees: 937 },
      { short: 'Sáb', label: '13/12 (Sáb)', gross: 5840, net: 5022, fees: 818 },
      { short: 'Dom', label: '14/12 (Dom)', gross: 5690, net: 4894, fees: 796 },
    ],
  },
  month: {
    deltaText: '+14,2% vs. ciclo anterior',
    points: [
      { short: '15/11', label: '15/11', gross: 5890, net: 5065, fees: 825 },
      { short: '20/11', label: '20/11', gross: 6240, net: 5366, fees: 874 },
      { short: '25/11', label: '25/11', gross: 6610, net: 5685, fees: 925 },
      { short: '30/11', label: '30/11', gross: 7120, net: 6123, fees: 997 },
      { short: '05/12', label: '05/12', gross: 7210, net: 6201, fees: 1009 },
      { short: '10/12', label: '10/12', gross: 7500, net: 6450, fees: 1050 },
    ],
  },
  '3m': {
    deltaText: '+24,8% no trimestre',
    points: [
      { short: 'Out', label: 'Outubro/2026', gross: 32500, net: 27950, fees: 4550 },
      { short: 'Nov', label: 'Novembro/2026', gross: 35520, net: 30547, fees: 4973 },
      { short: 'Dez', label: 'Dezembro/2026', gross: 40570, net: 34890, fees: 5680 },
    ],
  },
  '6m': {
    deltaText: '+49,2% em 6 meses',
    points: [
      { short: 'Jul', label: 'Julho/2026', gross: 27180, net: 23375, fees: 3805 },
      { short: 'Ago', label: 'Agosto/2026', gross: 29450, net: 25327, fees: 4123 },
      { short: 'Set', label: 'Setembro/2026', gross: 31120, net: 26763, fees: 4357 },
      { short: 'Out', label: 'Outubro/2026', gross: 32500, net: 27950, fees: 4550 },
      { short: 'Nov', label: 'Novembro/2026', gross: 35520, net: 30547, fees: 4973 },
      { short: 'Dez', label: 'Dezembro/2026', gross: 40570, net: 34890, fees: 5680 },
    ],
  },
  '1y': {
    deltaText: '+84,5% em 12 meses',
    points: [
      { short: 'Jan', label: 'Jan/26', gross: 21980, net: 18903, fees: 3077 },
      { short: 'Mar', label: 'Mar/26', gross: 24310, net: 20907, fees: 3403 },
      { short: 'Mai', label: 'Mai/26', gross: 26400, net: 22704, fees: 3696 },
      { short: 'Jul', label: 'Jul/26', gross: 27180, net: 23375, fees: 3805 },
      { short: 'Set', label: 'Set/26', gross: 31120, net: 26763, fees: 4357 },
      { short: 'Nov', label: 'Nov/26', gross: 35520, net: 30547, fees: 4973 },
      { short: 'Dez', label: 'Dez/26', gross: 40570, net: 34890, fees: 5680 },
    ],
  },
}

export const MONTHLY_CASHFLOW_6M: readonly MonthlyCashflowPoint[] = [
  { month: 'Jul', entradas: 23375, saidas: 19800 },
  { month: 'Ago', entradas: 25327, saidas: 22100 },
  { month: 'Set', entradas: 26763, saidas: 24500 },
  { month: 'Out', entradas: 27950, saidas: 25200 },
  { month: 'Nov', entradas: 30547, saidas: 28900 },
  { month: 'Dez', entradas: 34890, saidas: 21500 },
]

function sanitizeCsvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

function formatBrlPlain(cents: number): string {
  const sign = cents < 0 ? '-' : ''
  const abs = Math.abs(cents) / 100
  return `${sign}R$ ${abs.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function buildFinanceCsv(items: readonly FinanceTransaction[]): string {
  const header = [
    'Codigo',
    'Data',
    'Descricao',
    'Tipo',
    'Meio',
    'Pedido',
    'Bruto',
    'Taxa',
    'Liquido',
    'Status',
  ]
  const rows = items.map((t) => [
    sanitizeCsvCell(t.code),
    sanitizeCsvCell(t.dateTime),
    sanitizeCsvCell(t.description),
    sanitizeCsvCell(FINANCE_TX_TYPE_LABELS[t.type]),
    sanitizeCsvCell(t.method),
    sanitizeCsvCell(t.orderCode ?? ''),
    sanitizeCsvCell(formatBrlPlain(t.grossCents)),
    sanitizeCsvCell(formatBrlPlain(t.feeCents)),
    sanitizeCsvCell(formatBrlPlain(t.netCents)),
    sanitizeCsvCell(t.status),
  ])
  return [header.join(';'), ...rows.map((r) => r.join(';'))].join('\r\n')
}
