import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  Send,
  X,
} from 'lucide-react'
import { StatusBadge } from '@/components/subflow'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { ReviewPhoto } from '@/features/reviews/data/mock-reviews'
import { formatCurrencyCents } from '@/features/subscribers/data/mock-subscribers'
import { cn } from '@/lib/utils'
import { useCrmDataStore } from '@/stores/crm-data-store'
import {
  COMPLAINT_PRIORITY_LABELS,
  COMPLAINT_REASON_LABELS,
  COMPLAINT_RESOLUTION_LABELS,
  type ComplaintResolutionAction,
} from '../data/mock-complaints'

type FlowOption = ComplaintResolutionAction | 'aguardando'

interface ComplaintDetailModalProps {
  complaintId: string | null
  onClose: () => void
  onOpenSubscriber: (subscriberId: string) => void
  onOpenOrder: (orderCode: string) => void
}

const PRIORITY_VARIANTS = {
  alta: 'danger',
  media: 'warning',
  baixa: 'neutral',
} as const

export function ComplaintDetailModal({
  complaintId,
  onClose,
  onOpenSubscriber,
  onOpenOrder,
}: ComplaintDetailModalProps) {
  return (
    <ComplaintDetailInner
      key={complaintId ?? 'closed'}
      complaintId={complaintId}
      onClose={onClose}
      onOpenSubscriber={onOpenSubscriber}
      onOpenOrder={onOpenOrder}
    />
  )
}

function ComplaintDetailInner({
  complaintId,
  onClose,
  onOpenSubscriber,
  onOpenOrder,
}: ComplaintDetailModalProps) {
  const complaint = useCrmDataStore((s) =>
    s.complaints.find((c) => c.id === complaintId) ?? null
  )
  const subscribers = useCrmDataStore((s) => s.subscribers)
  const startComplaintAnalysis = useCrmDataStore(
    (s) => s.startComplaintAnalysis
  )
  const requestCustomerReply = useCrmDataStore((s) => s.requestCustomerReply)
  const resolveComplaint = useCrmDataStore((s) => s.resolveComplaint)
  const reopenComplaint = useCrmDataStore((s) => s.reopenComplaint)

  const [flowOption, setFlowOption] = useState<FlowOption>('reenvio')
  const [message, setMessage] = useState('')
  const [amountBrl, setAmountBrl] = useState('15,00')
  const [lightbox, setLightbox] = useState<{
    photos: ReviewPhoto[]
    index: number
  } | null>(null)

  if (!complaint) {
    return (
      <Dialog open={false} onOpenChange={(open) => !open && onClose()}>
        <DialogContent />
      </Dialog>
    )
  }

  const subscriber = subscribers.find(
    (s) => s.maskedName === complaint.subscriberName
  )

  const isClosed =
    complaint.status === 'resolvido' || complaint.status === 'recusado'
  const needsAmount = flowOption === 'credito' || flowOption === 'estorno'
  const requiresMessage =
    flowOption === 'aguardando' ||
    flowOption === 'recusar' ||
    flowOption === 'resposta'

  const handleConfirmAction = (e: React.FormEvent) => {
    e.preventDefault()
    if (requiresMessage && !message.trim()) return

    if (flowOption === 'aguardando') {
      requestCustomerReply(complaint.id, message)
      setMessage('')
      return
    }

    const parsedAmount = Number(amountBrl.replace(',', '.'))
    const amountCents =
      needsAmount && !Number.isNaN(parsedAmount) && parsedAmount > 0
        ? Math.round(parsedAmount * 100)
        : undefined

    resolveComplaint(complaint.id, {
      action: flowOption,
      message,
      amountCents,
    })
    setMessage('')
  }

  return (
    <Dialog
      open={true}
      onOpenChange={(open) => {
        if (!open) {
          setLightbox(null)
          onClose()
        }
      }}
    >
      <DialogContent
        showCloseButton={lightbox === null}
        onEscapeKeyDown={(e) => {
          if (lightbox !== null) {
            e.preventDefault()
            setLightbox(null)
          }
        }}
        className='flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl'
      >
        <DialogHeader className='gap-2 border-b border-border px-5 pt-5 pb-4'>
          <div className='flex flex-wrap items-center gap-2 pr-7'>
            <DialogTitle className='font-mono text-base font-bold'>
              {complaint.protocol}
            </DialogTitle>
            <StatusBadge status={complaint.status} />
            <Badge variant={PRIORITY_VARIANTS[complaint.priority]}>
              Prioridade {COMPLAINT_PRIORITY_LABELS[complaint.priority]}
            </Badge>
          </div>
          <DialogDescription className='flex flex-wrap items-center gap-1 text-xs'>
            {subscriber ? (
              <button
                type='button'
                onClick={() => {
                  onClose()
                  onOpenSubscriber(subscriber.id)
                }}
                className='font-medium text-primary underline-offset-2 hover:underline'
              >
                {complaint.subscriberName}
              </button>
            ) : (
              <span>{complaint.subscriberName}</span>
            )}
            <span>· {complaint.cityUf}</span>
            <span>· Enviada pelo cliente em {complaint.createdAt}</span>
          </DialogDescription>
        </DialogHeader>

        <div className='flex-1 space-y-4 overflow-y-auto p-5 text-xs'>
          {/* Relato + Fotos do Cliente */}
          <div className='space-y-2.5 rounded-md border border-border p-3.5'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <span className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                Relato do cliente · {COMPLAINT_REASON_LABELS[complaint.reason]}
              </span>
              {complaint.orderCode && (
                <button
                  type='button'
                  onClick={() => {
                    onClose()
                    onOpenOrder(complaint.orderCode!)
                  }}
                  className='inline-flex items-center gap-1 font-mono font-semibold text-primary underline-offset-2 hover:underline'
                >
                  Pedido {complaint.orderCode}
                  <ChevronRight className='size-3.5' aria-hidden='true' />
                </button>
              )}
            </div>
            <p className='leading-relaxed text-foreground'>
              “{complaint.description}”
            </p>

            {complaint.photos && complaint.photos.length > 0 && (
              <div className='flex flex-wrap gap-2 pt-1'>
                {complaint.photos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type='button'
                    onClick={() =>
                      setLightbox({ photos: complaint.photos!, index: idx })
                    }
                    aria-label={`Ampliar foto: ${photo.caption}`}
                    className='overflow-hidden rounded-md border border-border bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
                  >
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      className='h-16 w-24 object-cover'
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Histórico de interações */}
          {(() => {
            const extraMessages = complaint.messages.filter(
              (m, idx) =>
                !(
                  idx === 0 &&
                  m.author === 'cliente' &&
                  m.text.trim() === complaint.description.trim()
                )
            )
            return (
              <div className='space-y-2.5 rounded-md border border-border p-3.5'>
                <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                  Histórico de interações ({extraMessages.length})
                </div>
                {extraMessages.length === 0 ? (
                  <p className='text-[11px] text-muted-foreground'>
                    Nenhuma atualização adicional registrada após o relato inicial.
                  </p>
                ) : (
                  <div className='space-y-2'>
                    {extraMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={cn(
                          'rounded-md border px-3 py-2',
                          msg.author === 'cliente'
                            ? 'border-border bg-muted/40'
                            : 'border-brand-border bg-brand-soft/40'
                        )}
                      >
                        <div className='mb-1 flex items-center justify-between gap-2 text-[11px]'>
                          <span className='font-semibold text-foreground'>
                            {msg.author === 'cliente'
                              ? complaint.subscriberName
                              : 'Equipe do Clube'}
                          </span>
                          <span className='font-mono text-muted-foreground'>
                            {msg.dateTime}
                          </span>
                        </div>
                        <p className='leading-relaxed text-foreground'>
                          {msg.text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })()}

          {/* Bloco de Fluxo & Tratativa */}
          <div className='space-y-3 rounded-md border border-border p-3.5'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <span className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                Tratativa &amp; Fluxo
              </span>
              {complaint.resolvedAt && (
                <span className='text-[11px] text-muted-foreground'>
                  Encerrada em {complaint.resolvedAt}
                </span>
              )}
            </div>

            {isClosed ? (
              <div className='space-y-3'>
                <div
                  className={cn(
                    'space-y-1.5 rounded-md border px-3 py-2.5 text-foreground',
                    complaint.status === 'resolvido'
                      ? 'border-success-border bg-success-soft/50'
                      : 'border-border bg-muted/50'
                  )}
                >
                  <div className='font-semibold'>
                    {complaint.resolutionAction
                      ? COMPLAINT_RESOLUTION_LABELS[complaint.resolutionAction]
                      : 'Atendimento concluído'}
                    {complaint.resolutionAmountCents != null &&
                      ` · ${formatCurrencyCents(complaint.resolutionAmountCents)}`}
                  </div>
                  {complaint.resolutionNote && (
                    <p className='text-muted-foreground'>
                      {complaint.resolutionNote}
                    </p>
                  )}
                  {complaint.replacementOrderCode && (
                    <button
                      type='button'
                      onClick={() => {
                        onClose()
                        onOpenOrder(complaint.replacementOrderCode!)
                      }}
                      className='inline-flex items-center gap-1 pt-0.5 font-mono font-semibold text-primary underline-offset-2 hover:underline'
                    >
                      Abrir pedido de reposição {complaint.replacementOrderCode}
                      <ChevronRight className='size-3.5' aria-hidden='true' />
                    </button>
                  )}
                </div>

                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() => reopenComplaint(complaint.id)}
                >
                  <RotateCcw className='size-3.5' aria-hidden='true' />
                  Reabrir reclamação
                </Button>
              </div>
            ) : (
              <form onSubmit={handleConfirmAction} className='space-y-3'>
                {complaint.status === 'aberto' && (
                  <div className='flex flex-wrap items-center justify-between gap-2 rounded-md border border-warning-border bg-warning-soft/40 px-3 py-2'>
                    <span className='text-warning-foreground'>
                      Reclamação recém-recebida. Você pode iniciar a análise ou
                      já aplicar uma tratativa.
                    </span>
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={() => startComplaintAnalysis(complaint.id)}
                    >
                      <Clock className='size-3.5' aria-hidden='true' />
                      Iniciar análise
                    </Button>
                  </div>
                )}

                <div
                  className={cn(
                    'grid gap-2.5',
                    needsAmount ? 'sm:grid-cols-[1fr_140px]' : ''
                  )}
                >
                  <div className='space-y-1.5'>
                    <Label htmlFor='cmp-action' className='text-[11px]'>
                      Ação de tratativa
                    </Label>
                    <Select
                      value={flowOption}
                      onValueChange={(v) => setFlowOption(v as FlowOption)}
                    >
                      <SelectTrigger
                        id='cmp-action'
                        aria-label='Ação de tratativa'
                        className='h-8 w-full text-xs'
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='reenvio'>
                          Reenviar pedido (gera reposição em Entregas)
                        </SelectItem>
                        <SelectItem value='credito'>
                          Aplicar crédito no próximo ciclo
                        </SelectItem>
                        <SelectItem value='estorno'>
                          Emitir estorno financeiro
                        </SelectItem>
                        <SelectItem value='reenviar_cobranca'>
                          Reenviar cobrança / link Pix
                        </SelectItem>
                        <SelectItem value='aguardando'>
                          Solicitar retorno do cliente (Aguardando cliente)
                        </SelectItem>
                        <SelectItem value='resposta'>
                          Responder e encerrar
                        </SelectItem>
                        <SelectItem value='recusar'>
                          Recusar reclamação (improcedente)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {needsAmount && (
                    <div className='space-y-1.5'>
                      <Label htmlFor='cmp-amount' className='text-[11px]'>
                        Valor (R$)
                      </Label>
                      <Input
                        id='cmp-amount'
                        value={amountBrl}
                        onChange={(e) => setAmountBrl(e.target.value)}
                        placeholder='15,00'
                        className='h-8 font-mono text-xs'
                      />
                    </div>
                  )}
                </div>

                <div className='space-y-1.5'>
                  <Label htmlFor='cmp-msg' className='text-[11px]'>
                    Mensagem ao cliente{' '}
                    {requiresMessage ? '(obrigatória)' : '(opcional)'}
                  </Label>
                  <Input
                    id='cmp-msg'
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      flowOption === 'aguardando'
                        ? 'Ex.: Poderia enviar uma foto da embalagem recebida?'
                        : flowOption === 'recusar'
                          ? 'Informe o motivo da recusa para o cliente...'
                          : 'Mensagem enviada ao cliente junto com a tratativa...'
                    }
                    className='h-8 text-xs'
                  />
                </div>

                <Button
                  type='submit'
                  size='sm'
                  variant={flowOption === 'recusar' ? 'destructive' : 'default'}
                  disabled={requiresMessage && !message.trim()}
                >
                  <Send className='size-3.5' aria-hidden='true' />
                  {flowOption === 'aguardando'
                    ? 'Enviar e aguardar cliente'
                    : flowOption === 'recusar'
                      ? 'Recusar reclamação'
                      : 'Aplicar tratativa'}
                </Button>
              </form>
            )}
          </div>
        </div>

        <DialogFooter className='border-t border-border px-5 py-3.5 sm:justify-end'>
          <Button type='button' variant='outline' size='sm' onClick={onClose}>
            Fechar
          </Button>
        </DialogFooter>

        {lightbox && lightbox.photos[lightbox.index] && (
          <div
            role='region'
            aria-label='Visualização ampliada da foto'
            className='absolute inset-0 z-50 flex flex-col justify-between bg-background p-5 text-foreground'
          >
            <div className='flex items-center justify-between gap-2 border-b border-border pb-3'>
              <span className='font-mono text-xs text-muted-foreground'>
                {lightbox.index + 1} / {lightbox.photos.length} ·{' '}
                {lightbox.photos[lightbox.index].caption}
              </span>
              <Button
                type='button'
                variant='outline'
                size='sm'
                aria-label='Fechar foto'
                onClick={() => setLightbox(null)}
              >
                <X className='size-4' aria-hidden='true' />
                Fechar
              </Button>
            </div>
            <div className='my-3 flex flex-1 items-center justify-center overflow-hidden rounded-md bg-muted/40 p-3'>
              <img
                src={lightbox.photos[lightbox.index].url}
                alt={lightbox.photos[lightbox.index].caption}
                className='max-h-full max-w-full rounded-md border border-border bg-card object-contain'
              />
            </div>
            {lightbox.photos.length > 1 && (
              <div className='flex items-center justify-center gap-2 border-t border-border pt-3'>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  aria-label='Foto anterior'
                  disabled={lightbox.index <= 0}
                  onClick={() =>
                    setLightbox({ ...lightbox, index: lightbox.index - 1 })
                  }
                >
                  <ChevronLeft className='size-4' aria-hidden='true' />
                  Anterior
                </Button>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  aria-label='Próxima foto'
                  disabled={lightbox.index >= lightbox.photos.length - 1}
                  onClick={() =>
                    setLightbox({ ...lightbox, index: lightbox.index + 1 })
                  }
                >
                  Próxima
                  <ChevronRight className='size-4' aria-hidden='true' />
                </Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
