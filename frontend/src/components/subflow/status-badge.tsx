import { Badge } from '@/components/ui/badge'

type SubFlowStatus =
  | 'ativo'
  | 'pendente'
  | 'retentativa'
  | 'falta_insumo'
  | 'em_transito'
  | 'entregue'
  | 'bloqueado'
  | 'autorizada'
  | 'operacional'
  | 'pausado'
  | 'cancelado'
  | 'pedido_feito'
  | 'confeccao'
  | 'etiqueta'
  | 'estoque_ok'
  | 'estoque_baixo'
  | 'sem_estoque'
  | 'aberto'
  | 'em_analise'
  | 'aguardando_cliente'
  | 'resolvido'
  | 'recusado'
  | 'liquidado'
  | 'a_liberar'
  | 'processando'
  | 'conectado'
  | 'desconectado'
  | 'erro'

const STATUS_MAP: Record<
  SubFlowStatus,
  {
    label: string
    variant: 'success' | 'warning' | 'danger' | 'info' | 'brand' | 'neutral'
    dot?: boolean
  }
> = {
  ativo: { label: 'Ativo', variant: 'success' },
  pendente: { label: 'Pendente', variant: 'warning' },
  retentativa: { label: 'Em retentativa', variant: 'warning', dot: true },
  falta_insumo: { label: 'Aguardando insumo', variant: 'danger', dot: true },
  em_transito: { label: 'Em trânsito', variant: 'info' },
  entregue: { label: 'Entregue', variant: 'brand' },
  bloqueado: { label: 'Bloqueado', variant: 'danger', dot: true },
  autorizada: { label: 'Autorizada', variant: 'success' },
  operacional: { label: 'Operacional', variant: 'success', dot: true },
  pausado: { label: 'Pausado', variant: 'neutral' },
  cancelado: { label: 'Cancelado', variant: 'neutral' },
  pedido_feito: { label: 'Pedido feito', variant: 'neutral' },
  confeccao: { label: 'Em confecção', variant: 'info' },
  etiqueta: { label: 'Etiqueta pronta', variant: 'info' },
  estoque_ok: { label: 'Normal', variant: 'success' },
  estoque_baixo: { label: 'Estoque baixo', variant: 'warning', dot: true },
  sem_estoque: { label: 'Zerado', variant: 'danger', dot: true },
  aberto: { label: 'Em aberto', variant: 'danger', dot: true },
  em_analise: { label: 'Em análise', variant: 'warning', dot: true },
  aguardando_cliente: { label: 'Aguardando cliente', variant: 'info', dot: true },
  resolvido: { label: 'Resolvida', variant: 'success' },
  recusado: { label: 'Recusada', variant: 'neutral' },
  liquidado: { label: 'Liquidado', variant: 'success' },
  a_liberar: { label: 'A liberar', variant: 'info', dot: true },
  processando: { label: 'Processando', variant: 'warning', dot: true },
  conectado: { label: 'Conectado', variant: 'success', dot: true },
  desconectado: { label: 'Desconectado', variant: 'neutral' },
  erro: { label: 'Com falha', variant: 'danger', dot: true },
}

interface StatusBadgeProps {
  status: SubFlowStatus
  label?: string
  showDot?: boolean
}

export function StatusBadge({ status, label, showDot }: StatusBadgeProps) {
  const cfg = STATUS_MAP[status]
  const renderDot = showDot ?? cfg.dot

  return (
    <Badge variant={cfg.variant}>
      {renderDot && (
        <span
          aria-hidden='true'
          className='size-1.5 shrink-0 rounded-full bg-current'
        />
      )}
      {label ?? cfg.label}
    </Badge>
  )
}
