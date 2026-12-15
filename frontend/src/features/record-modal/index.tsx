import { useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  MapPin,
  MessageSquareReply,
  PauseCircle,
  PlayCircle,
  Printer,
  Send,
  ShieldAlert,
  Sparkles,
  Star,
  Tag,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  SegmentedControl,
  StatusBadge,
  type SegmentedOption,
} from '@/components/subflow'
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
import {
  PIPELINE_STEPS,
  type Delivery,
} from '@/features/deliveries/data/mock-deliveries'
import { printShippingLabel10x15 } from '@/features/deliveries/lib/print-shipping-label'
import type { Review, ReviewPhoto } from '@/features/reviews/data/mock-reviews'
import {
  PAYMENT_METHOD_LABELS,
  TIER_LABELS,
  formatCurrencyCents,
  type Subscriber,
  type SubscriberOrder,
} from '@/features/subscribers/data/mock-subscribers'
import { cn } from '@/lib/utils'
import { useCrmDataStore } from '@/stores/crm-data-store'

type SubscriberTab = 'resumo' | 'pedidos' | 'avaliacoes'
type OrderTab = 'resumo' | 'rastreio' | 'avaliacao'

export type RecordModalTarget =
  | { kind: 'subscriber'; subscriberId: string; tab?: SubscriberTab }
  | { kind: 'order'; orderCode: string; tab?: OrderTab }

interface SubFlowRecordModalProps {
  target: RecordModalTarget | null
  onClose: () => void
}

function getTargetKey(target: RecordModalTarget | null): string {
  if (!target) return 'closed'
  return target.kind === 'subscriber'
    ? `sub-${target.subscriberId}-${target.tab ?? 'resumo'}`
    : `ord-${target.orderCode}-${target.tab ?? 'resumo'}`
}

export function SubFlowRecordModal({
  target,
  onClose,
}: SubFlowRecordModalProps) {
  return (
    <RecordModalInner
      key={getTargetKey(target)}
      initialTarget={target}
      onClose={onClose}
    />
  )
}

interface LightboxState {
  photos: ReviewPhoto[]
  index: number
}

function RecordModalInner({
  initialTarget,
  onClose,
}: {
  initialTarget: RecordModalTarget | null
  onClose: () => void
}) {
  const [history, setHistory] = useState<RecordModalTarget[]>(() =>
    initialTarget ? [initialTarget] : []
  )
  const [lightbox, setLightbox] = useState<LightboxState | null>(null)

  const subscribers = useCrmDataStore((s) => s.subscribers)
  const deliveries = useCrmDataStore((s) => s.deliveries)
  const reviews = useCrmDataStore((s) => s.reviews)

  if (!initialTarget || history.length === 0) {
    return (
      <Dialog open={false} onOpenChange={(open) => !open && onClose()}>
        <DialogContent />
      </Dialog>
    )
  }

  const current = history[history.length - 1]
  const canGoBack = history.length > 1

  const pushView = (next: RecordModalTarget) => {
    setHistory((prev) => [...prev, next])
  }

  const goBack = () => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev))
  }

  const setActiveTab = (tab: SubscriberTab | OrderTab) => {
    setHistory((prev) => {
      if (prev.length === 0) return prev
      const top = prev[prev.length - 1]
      const updated =
        top.kind === 'subscriber'
          ? { ...top, tab: tab as SubscriberTab }
          : { ...top, tab: tab as OrderTab }
      return [...prev.slice(0, -1), updated]
    })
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
        {current.kind === 'subscriber' ? (
          <SubscriberView
            subscriber={
              subscribers.find((s) => s.id === current.subscriberId) ?? null
            }
            deliveries={deliveries}
            reviews={reviews}
            activeTab={current.tab ?? 'resumo'}
            onTabChange={setActiveTab}
            canGoBack={canGoBack}
            onGoBack={goBack}
            onOpenOrder={(orderCode, tab = 'resumo') =>
              pushView({ kind: 'order', orderCode, tab })
            }
            onOpenLightbox={(photos, index) => setLightbox({ photos, index })}
            onClose={onClose}
          />
        ) : (
          <OrderView
            orderCode={current.orderCode}
            subscribers={subscribers}
            deliveries={deliveries}
            reviews={reviews}
            activeTab={current.tab ?? 'resumo'}
            onTabChange={setActiveTab}
            canGoBack={canGoBack}
            onGoBack={goBack}
            onOpenSubscriber={(subscriberId) =>
              pushView({ kind: 'subscriber', subscriberId, tab: 'resumo' })
            }
            onOpenLightbox={(photos, index) => setLightbox({ photos, index })}
            onClose={onClose}
          />
        )}

        {lightbox && (
          <PhotoLightbox
            photos={lightbox.photos}
            index={lightbox.index}
            onIndexChange={(index) => setLightbox({ ...lightbox, index })}
            onClose={() => setLightbox(null)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function PhotoGallery({
  photos,
  onOpenLightbox,
}: {
  photos?: ReviewPhoto[]
  onOpenLightbox: (photos: ReviewPhoto[], index: number) => void
}) {
  if (!photos || photos.length === 0) return null
  return (
    <div className='flex flex-wrap gap-2 pt-1'>
      {photos.map((photo, idx) => (
        <button
          key={photo.id}
          type='button'
          onClick={() => onOpenLightbox(photos, idx)}
          aria-label={`Ampliar foto: ${photo.caption}`}
          className='group relative overflow-hidden rounded-md border border-border bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
        >
          <img
            src={photo.url}
            alt={photo.caption}
            className='h-16 w-24 object-cover transition-transform group-hover:scale-105'
          />
        </button>
      ))}
    </div>
  )
}

function PhotoLightbox({
  photos,
  index,
  onIndexChange,
  onClose,
}: {
  photos: ReviewPhoto[]
  index: number
  onIndexChange: (index: number) => void
  onClose: () => void
}) {
  const current = photos[index]
  if (!current) return null

  return (
    <div
      role='region'
      aria-label='Visualização ampliada da foto'
      className='absolute inset-0 z-50 flex flex-col justify-between bg-background p-5 text-foreground'
    >
      <div className='flex items-center justify-between gap-2 border-b border-border pb-3'>
        <span className='font-mono text-xs text-muted-foreground'>
          {index + 1} / {photos.length} · {current.caption}
        </span>
        <Button
          type='button'
          variant='outline'
          size='sm'
          aria-label='Fechar foto'
          onClick={onClose}
        >
          <X className='size-4' aria-hidden='true' />
          Fechar
        </Button>
      </div>

      <div className='flex flex-1 items-center justify-center overflow-hidden rounded-md bg-muted/40 p-3 my-3'>
        <img
          src={current.url}
          alt={current.caption}
          className='max-h-full max-w-full rounded-md border border-border bg-card object-contain'
        />
      </div>

      {photos.length > 1 && (
        <div className='flex items-center justify-center gap-2 border-t border-border pt-3'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            aria-label='Foto anterior'
            disabled={index <= 0}
            onClick={() => onIndexChange(Math.max(0, index - 1))}
          >
            <ChevronLeft className='size-4' aria-hidden='true' />
            Anterior
          </Button>
          <Button
            type='button'
            variant='outline'
            size='sm'
            aria-label='Próxima foto'
            disabled={index >= photos.length - 1}
            onClick={() =>
              onIndexChange(Math.min(photos.length - 1, index + 1))
            }
          >
            Próxima
            <ChevronRight className='size-4' aria-hidden='true' />
          </Button>
        </div>
      )}
    </div>
  )
}

function StarsRow({ rating }: { rating: number }) {
  return (
    <div
      className='flex items-center gap-0.5'
      aria-label={`Nota ${rating} de 5`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden='true'
          className={
            i < rating
              ? 'size-3.5 fill-warning text-warning'
              : 'size-3.5 text-muted-foreground/40'
          }
        />
      ))}
    </div>
  )
}

function SubscriberView({
  subscriber,
  deliveries,
  reviews,
  activeTab,
  onTabChange,
  canGoBack,
  onGoBack,
  onOpenOrder,
  onOpenLightbox,
  onClose,
}: {
  subscriber: Subscriber | null
  deliveries: Delivery[]
  reviews: Review[]
  activeTab: SubscriberTab
  onTabChange: (tab: SubscriberTab) => void
  canGoBack: boolean
  onGoBack: () => void
  onOpenOrder: (orderCode: string, tab?: OrderTab) => void
  onOpenLightbox: (photos: ReviewPhoto[], index: number) => void
  onClose: () => void
}) {
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [confirmLgpd, setConfirmLgpd] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  const togglePauseSubscriber = useCrmDataStore((s) => s.togglePauseSubscriber)
  const resendBilling = useCrmDataStore((s) => s.resendBilling)
  const requestLgpd = useCrmDataStore((s) => s.requestLgpd)
  const cancelSubscription = useCrmDataStore((s) => s.cancelSubscription)

  if (!subscriber) {
    return (
      <div className='p-6 text-xs text-muted-foreground'>
        Assinante não encontrado.
      </div>
    )
  }

  const orderCodes = new Set(subscriber.orders.map((o) => o.code))
  const subscriberReviews = reviews.filter(
    (r) =>
      orderCodes.has(r.orderCode) || r.subscriberName === subscriber.maskedName
  )

  const isCanceled = subscriber.status === 'cancelado'
  const isPaused = subscriber.status === 'pausado'
  const canResendBilling =
    !isCanceled &&
    (subscriber.status === 'retentativa' ||
      subscriber.paymentMethod !== 'cartao')
  const totalMonthlyCents = subscriber.monthlyCents + subscriber.shippingCents

  const tabOptions: readonly SegmentedOption<SubscriberTab>[] = [
    { value: 'resumo', label: 'Resumo & Ações' },
    { value: 'pedidos', label: `Pedidos (${subscriber.orders.length})` },
    { value: 'avaliacoes', label: `Avaliações (${subscriberReviews.length})` },
  ]

  return (
    <>
      <DialogHeader className='gap-3 border-b border-border px-5 pt-5 pb-4'>
        {canGoBack && (
          <button
            type='button'
            onClick={onGoBack}
            className='inline-flex w-fit items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
          >
            <ArrowLeft className='size-3.5' aria-hidden='true' />
            Voltar
          </button>
        )}
        <div className='flex flex-wrap items-start justify-between gap-2 pr-7'>
          <div className='space-y-1'>
            <div className='flex flex-wrap items-center gap-2'>
              <DialogTitle className='font-jakarta text-base font-bold'>
                {subscriber.maskedName}
              </DialogTitle>
              <StatusBadge status={subscriber.status} />
            </div>
            <DialogDescription className='text-xs'>
              {subscriber.cityUf} · {subscriber.planName} · Desde{' '}
              {subscriber.joinedAt}
            </DialogDescription>
          </div>
        </div>

        <SegmentedControl
          ariaLabel='Seções do assinante'
          options={tabOptions}
          value={activeTab}
          onValueChange={onTabChange}
          className='w-fit max-w-full'
        />
      </DialogHeader>

      <div className='flex-1 space-y-4 overflow-y-auto p-5'>
        {activeTab === 'resumo' && (
          <>
            {subscriber.dunningInfo && !isCanceled && (
              <div className='rounded-md border border-warning-border bg-warning-soft px-3.5 py-2.5 text-xs text-warning-foreground'>
                <span className='font-semibold'>Cobrança em atenção:</span>{' '}
                {subscriber.dunningInfo}
              </div>
            )}

            {subscriber.lgpdRequested && (
              <div className='rounded-md border border-info-border bg-info-soft px-3.5 py-2.5 text-xs text-info-foreground'>
                Solicitação de anonimização (LGPD Art. 18) registrada para
                execução pelo operador.
              </div>
            )}

            {isCanceled && subscriber.cancelReason && (
              <div className='rounded-md border border-border bg-muted px-3.5 py-2.5 text-xs text-muted-foreground'>
                <span className='font-semibold text-foreground'>
                  Motivo do cancelamento:
                </span>{' '}
                {subscriber.cancelReason}
              </div>
            )}

            <div className='grid gap-3 sm:grid-cols-2'>
              <div className='space-y-2 rounded-md border border-border p-3.5'>
                <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                  Plano &amp; Valores
                </div>
                <dl className='space-y-1.5 text-xs'>
                  <div className='flex items-center justify-between gap-2'>
                    <dt className='text-muted-foreground'>Nível</dt>
                    <dd className='font-medium'>
                      {TIER_LABELS[subscriber.tier]}
                    </dd>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <dt className='text-muted-foreground'>Plano</dt>
                    <dd className='font-mono tabular-nums'>
                      {formatCurrencyCents(subscriber.monthlyCents)}
                    </dd>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <dt className='text-muted-foreground'>Frete</dt>
                    <dd className='font-mono tabular-nums'>
                      {formatCurrencyCents(subscriber.shippingCents)}
                    </dd>
                  </div>
                  <div className='flex items-center justify-between gap-2 border-t border-border pt-1.5 font-semibold'>
                    <dt>Total mensal</dt>
                    <dd className='font-mono tabular-nums'>
                      {formatCurrencyCents(totalMonthlyCents)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className='space-y-2 rounded-md border border-border p-3.5'>
                <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                  Cobrança &amp; Ciclo
                </div>
                <dl className='space-y-1.5 text-xs'>
                  <div className='flex items-center justify-between gap-2'>
                    <dt className='text-muted-foreground'>Meio</dt>
                    <dd className='font-medium'>
                      {PAYMENT_METHOD_LABELS[subscriber.paymentMethod]}
                      {subscriber.cardLast4
                        ? ` •••• ${subscriber.cardLast4}`
                        : ''}
                    </dd>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <dt className='text-muted-foreground'>Dia de cobrança</dt>
                    <dd className='font-mono'>Dia {subscriber.billingDay}</dd>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <dt className='text-muted-foreground'>Próxima renovação</dt>
                    <dd className='font-mono'>
                      {subscriber.nextBillingAt ?? '—'}
                    </dd>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <dt className='text-muted-foreground'>Ciclos concluídos</dt>
                    <dd className='font-mono'>{subscriber.orders.length}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className='space-y-3 rounded-md border border-border p-3.5'>
              <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                Ações da Assinatura
              </div>

              <div className='flex flex-wrap gap-2'>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  disabled={isCanceled}
                  onClick={() => togglePauseSubscriber(subscriber.id)}
                >
                  {isPaused ? (
                    <>
                      <PlayCircle className='size-3.5' aria-hidden='true' />
                      Reativar assinatura
                    </>
                  ) : (
                    <>
                      <PauseCircle className='size-3.5' aria-hidden='true' />
                      Pausar ciclo
                    </>
                  )}
                </Button>

                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  disabled={!canResendBilling}
                  onClick={() => resendBilling(subscriber.id)}
                >
                  <Send className='size-3.5' aria-hidden='true' />
                  Reenviar cobrança
                </Button>

                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  disabled={Boolean(subscriber.lgpdRequested)}
                  onClick={() => {
                    setConfirmCancel(false)
                    setConfirmLgpd((prev) => !prev)
                  }}
                >
                  <ShieldAlert className='size-3.5' aria-hidden='true' />
                  {subscriber.lgpdRequested
                    ? 'LGPD solicitada'
                    : 'Solicitar LGPD'}
                </Button>

                <Button
                  type='button'
                  variant='destructive'
                  size='sm'
                  disabled={isCanceled}
                  onClick={() => {
                    setConfirmLgpd(false)
                    setConfirmCancel((prev) => !prev)
                  }}
                >
                  <Ban className='size-3.5' aria-hidden='true' />
                  {isCanceled ? 'Cancelada' : 'Cancelar assinatura'}
                </Button>
              </div>

              {confirmLgpd && !subscriber.lgpdRequested && (
                <div className='space-y-2 rounded-md border border-border bg-muted/50 p-3 text-xs'>
                  <p className='font-medium text-foreground'>
                    Abrir solicitação de anonimização (LGPD Art. 18)?
                  </p>
                  <p className='text-muted-foreground'>
                    Os dados pessoais criptografados serão limpos pelo operador
                    mantendo faturas e Cidade/UF para fins fiscais.
                  </p>
                  <div className='flex flex-wrap gap-2'>
                    <Button
                      type='button'
                      size='sm'
                      onClick={() => {
                        requestLgpd(subscriber.id)
                        setConfirmLgpd(false)
                      }}
                    >
                      Confirmar solicitação
                    </Button>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={() => setConfirmLgpd(false)}
                    >
                      Voltar
                    </Button>
                  </div>
                </div>
              )}

              {confirmCancel && !isCanceled && (
                <div className='space-y-2.5 rounded-md border border-danger-border bg-danger-soft/50 p-3 text-xs'>
                  <p className='font-semibold text-foreground'>
                    Confirmar cancelamento da assinatura
                  </p>
                  <p className='text-muted-foreground'>
                    A ação interrompe renovações futuras de forma idempotente,
                    preservando o histórico de pedidos e avaliações.
                  </p>
                  <Input
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder='Motivo do cancelamento (opcional)'
                    aria-label='Motivo do cancelamento'
                    className='h-8 bg-background text-xs'
                  />
                  <div className='flex flex-wrap gap-2'>
                    <Button
                      type='button'
                      variant='destructive'
                      size='sm'
                      onClick={() => {
                        cancelSubscription(subscriber.id, cancelReason)
                        setConfirmCancel(false)
                        setCancelReason('')
                      }}
                    >
                      Confirmar cancelamento
                    </Button>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={() => {
                        setConfirmCancel(false)
                        setCancelReason('')
                      }}
                    >
                      Voltar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'pedidos' && (
          <div className='space-y-2.5'>
            {subscriber.orders.length === 0 ? (
              <div className='rounded-md border border-dashed border-border py-8 text-center text-xs text-muted-foreground'>
                Nenhum pedido registrado para este assinante até o momento.
              </div>
            ) : (
              subscriber.orders.map((order) => {
                const matchedDelivery = deliveries.find(
                  (d) => d.orderCode === order.code
                )
                const badgeStatus = matchedDelivery?.stage ?? order.status
                return (
                  <button
                    key={order.code}
                    type='button'
                    onClick={() => onOpenOrder(order.code, 'resumo')}
                    className='flex w-full flex-wrap items-center justify-between gap-3 rounded-md border border-border px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
                  >
                    <div className='space-y-0.5'>
                      <div className='flex items-center gap-1.5'>
                        <span className='font-mono font-semibold text-primary'>
                          {order.code}
                        </span>
                        <ChevronRight
                          className='size-3.5 text-primary'
                          aria-hidden='true'
                        />
                        <span className='text-muted-foreground'>
                          · {order.cycle}
                        </span>
                      </div>
                      <div className='text-[11px] text-muted-foreground'>
                        Emitido em {order.date}
                        {order.trackingCode
                          ? ` · Rastreio ${order.trackingCode}`
                          : ''}
                      </div>
                    </div>
                    <div className='flex items-center gap-3'>
                      <div className='text-right font-mono tabular-nums'>
                        <div className='font-semibold text-foreground'>
                          {formatCurrencyCents(order.grossCents)}
                        </div>
                        <div className='text-[11px] text-muted-foreground'>
                          Líq. {formatCurrencyCents(order.netCents)}
                        </div>
                      </div>
                      <StatusBadge status={badgeStatus} />
                    </div>
                  </button>
                )
              })
            )}
          </div>
        )}

        {activeTab === 'avaliacoes' && (
          <div className='space-y-3'>
            {subscriberReviews.length === 0 ? (
              <div className='rounded-md border border-dashed border-border py-8 text-center text-xs text-muted-foreground'>
                Este assinante ainda não enviou avaliações.
              </div>
            ) : (
              subscriberReviews.map((review) => (
                <div
                  key={review.id}
                  className='space-y-2 rounded-md border border-border p-3.5 text-xs'
                >
                  <div className='flex flex-wrap items-center justify-between gap-2'>
                    <div className='flex items-center gap-2'>
                      <StarsRow rating={review.rating} />
                      {review.highlighted && (
                        <Badge variant='brand'>Destaque</Badge>
                      )}
                      {!review.partnerReply && (
                        <Badge variant='warning'>Sem resposta</Badge>
                      )}
                    </div>
                    <div className='flex items-center gap-2'>
                      <button
                        type='button'
                        onClick={() => onOpenOrder(review.orderCode, 'avaliacao')}
                        className='font-mono text-[11px] font-semibold text-primary underline-offset-2 hover:underline'
                      >
                        {review.orderCode}
                      </button>
                      <span className='text-[11px] text-muted-foreground'>
                        · {review.date}
                      </span>
                    </div>
                  </div>
                  <p className='leading-relaxed text-foreground'>
                    “{review.comment}”
                  </p>
                  <PhotoGallery
                    photos={review.photos}
                    onOpenLightbox={onOpenLightbox}
                  />
                  {review.partnerReply && (
                    <div className='rounded border border-border bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground'>
                      <span className='font-semibold text-foreground'>
                        Resposta do clube:
                      </span>{' '}
                      {review.partnerReply}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <DialogFooter className='border-t border-border px-5 py-3.5 sm:justify-between'>
        <span className='text-xs text-muted-foreground'>
          Visão isolada do parceiro · Dados pessoais sensíveis protegidos.
        </span>
        <Button type='button' variant='outline' size='sm' onClick={onClose}>
          Fechar
        </Button>
      </DialogFooter>
    </>
  )
}

function OrderView({
  orderCode,
  subscribers,
  deliveries,
  reviews,
  activeTab,
  onTabChange,
  canGoBack,
  onGoBack,
  onOpenSubscriber,
  onOpenLightbox,
  onClose,
}: {
  orderCode: string
  subscribers: Subscriber[]
  deliveries: Delivery[]
  reviews: Review[]
  activeTab: OrderTab
  onTabChange: (tab: OrderTab) => void
  canGoBack: boolean
  onGoBack: () => void
  onOpenSubscriber: (subscriberId: string) => void
  onOpenLightbox: (photos: ReviewPhoto[], index: number) => void
  onClose: () => void
}) {
  const [reportingIncident, setReportingIncident] = useState(false)
  const [incidentText, setIncidentText] = useState('')
  const [replyText, setReplyText] = useState('')

  const generateLabel = useCrmDataStore((s) => s.generateLabel)
  const resendTracking = useCrmDataStore((s) => s.resendTracking)
  const reportIncident = useCrmDataStore((s) => s.reportIncident)
  const saveReviewReply = useCrmDataStore((s) => s.saveReviewReply)
  const toggleReviewHighlight = useCrmDataStore((s) => s.toggleReviewHighlight)

  const delivery = deliveries.find((d) => d.orderCode === orderCode) ?? null
  const review = reviews.find((r) => r.orderCode === orderCode) ?? null

  const subscriber =
    subscribers.find((s) => s.orders.some((o) => o.code === orderCode)) ??
    (delivery
      ? subscribers.find((s) => s.maskedName === delivery.subscriberName)
      : undefined) ??
    (review
      ? subscribers.find((s) => s.maskedName === review.subscriberName)
      : undefined)

  const subscriberOrder: SubscriberOrder | undefined = subscriber?.orders.find(
    (o) => o.code === orderCode
  )

  const displayName =
    delivery?.subscriberName ??
    review?.subscriberName ??
    subscriber?.maskedName ??
    'Assinante'
  const displayCityUf = delivery?.cityUf ?? review?.cityUf ?? subscriber?.cityUf
  const displayCycle =
    delivery?.cycle ?? review?.cycle ?? subscriberOrder?.cycle ?? ''
  const displayStatus = delivery?.stage ?? subscriberOrder?.status

  const tabOptions: readonly SegmentedOption<OrderTab>[] = [
    { value: 'resumo', label: 'Resumo & Estágios' },
    { value: 'rastreio', label: 'Rastreio' },
    { value: 'avaliacao', label: 'Avaliação' },
  ]

  const handleCopyTracking = async () => {
    if (!delivery?.trackingCode) return
    try {
      await navigator.clipboard.writeText(delivery.trackingCode)
      toast.success(`Rastreio ${delivery.trackingCode} copiado.`)
    } catch {
      toast.info(`Código de rastreio: ${delivery.trackingCode}`)
    }
  }

  return (
    <>
      <DialogHeader className='gap-3 border-b border-border px-5 pt-5 pb-4'>
        {canGoBack && (
          <button
            type='button'
            onClick={onGoBack}
            className='inline-flex w-fit items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
          >
            <ArrowLeft className='size-3.5' aria-hidden='true' />
            Voltar
          </button>
        )}

        <div className='space-y-1 pr-7'>
          <div className='flex flex-wrap items-center gap-2'>
            <DialogTitle className='font-mono text-base font-bold'>
              {orderCode}
            </DialogTitle>
            {displayStatus && <StatusBadge status={displayStatus} />}
          </div>
          <DialogDescription className='flex flex-wrap items-center gap-1 text-xs'>
            {subscriber ? (
              <button
                type='button'
                onClick={() => onOpenSubscriber(subscriber.id)}
                className='font-medium text-primary underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
              >
                {displayName}
              </button>
            ) : (
              <span>{displayName}</span>
            )}
            {displayCityUf && <span>· {displayCityUf}</span>}
            {displayCycle && <span>· {displayCycle}</span>}
          </DialogDescription>
        </div>

        <SegmentedControl
          ariaLabel='Seções do pedido'
          options={tabOptions}
          value={activeTab}
          onValueChange={onTabChange}
          className='w-fit max-w-full'
        />
      </DialogHeader>

      <div className='flex-1 space-y-4 overflow-y-auto p-5'>
        {activeTab === 'resumo' && (
          <>
            {delivery ? (
              <>
                <div className='space-y-2.5 rounded-md border border-border p-3.5'>
                  <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                    Estágios do pedido
                  </div>
                  <ol className='grid grid-cols-2 gap-2 md:grid-cols-6'>
                    {PIPELINE_STEPS.map((item) => {
                      const isDone =
                        delivery.stage === 'entregue' ||
                        item.step < delivery.stageStep
                      const isBlocked =
                        delivery.stage === 'falta_insumo' && item.step === 2
                      const isCurrent =
                        !isBlocked &&
                        delivery.stage !== 'entregue' &&
                        item.step === delivery.stageStep

                      return (
                        <li
                          key={item.step}
                          className={cn(
                            'flex flex-col gap-1 rounded-md border px-2.5 py-2 text-[11px]',
                            isBlocked &&
                              'border-danger-border bg-danger-soft text-danger-foreground',
                            isCurrent &&
                              'border-brand-border bg-brand-soft text-brand-text',
                            isDone &&
                              !isBlocked &&
                              'border-success-border bg-success-soft/60 text-foreground',
                            !isDone &&
                              !isCurrent &&
                              !isBlocked &&
                              'border-border bg-muted/30 text-muted-foreground'
                          )}
                        >
                          <div className='flex items-center justify-between font-mono text-[10px]'>
                            <span>0{item.step}</span>
                            {isDone && !isBlocked && (
                              <Check
                                className='size-3 text-success'
                                aria-hidden='true'
                              />
                            )}
                            {isBlocked && (
                              <AlertTriangle
                                className='size-3 text-danger-foreground'
                                aria-hidden='true'
                              />
                            )}
                          </div>
                          <span className='leading-tight font-medium'>
                            {item.label}
                          </span>
                        </li>
                      )
                    })}
                  </ol>
                </div>

                {delivery.stockAlert && (
                  <div className='rounded-md border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs text-danger-foreground'>
                    <span className='font-semibold'>Alerta de estoque:</span>{' '}
                    {delivery.stockAlert}
                  </div>
                )}

                {delivery.incidentNote && (
                  <div className='rounded-md border border-warning-border bg-warning-soft px-3.5 py-2.5 text-xs text-warning-foreground'>
                    <span className='font-semibold'>Ocorrência registrada:</span>{' '}
                    {delivery.incidentNote}
                  </div>
                )}

                <div className='grid gap-3 sm:grid-cols-2'>
                  <div className='space-y-2 rounded-md border border-border p-3.5'>
                    <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                      Pacote &amp; Plano
                    </div>
                    <dl className='space-y-1.5 text-xs'>
                      <div className='flex items-center justify-between gap-2'>
                        <dt className='text-muted-foreground'>Nível</dt>
                        <dd className='font-medium'>
                          {TIER_LABELS[delivery.tier]}
                        </dd>
                      </div>
                      <div className='flex items-center justify-between gap-2'>
                        <dt className='text-muted-foreground'>Plano</dt>
                        <dd className='font-medium'>{delivery.planName}</dd>
                      </div>
                      <div className='flex items-start justify-between gap-2'>
                        <dt className='text-muted-foreground'>Itens</dt>
                        <dd className='text-right text-foreground'>
                          {delivery.itemsSummary}
                        </dd>
                      </div>
                      <div className='flex items-center justify-between gap-2'>
                        <dt className='text-muted-foreground'>Emitido em</dt>
                        <dd className='font-mono'>{delivery.createdAt}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className='space-y-2 rounded-md border border-border p-3.5'>
                    <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                      Envio &amp; Rastreio
                    </div>
                    <dl className='space-y-1.5 text-xs'>
                      <div className='flex items-center justify-between gap-2'>
                        <dt className='text-muted-foreground'>
                          Transportadora
                        </dt>
                        <dd className='font-medium'>{delivery.carrier}</dd>
                      </div>
                      <div className='flex items-center justify-between gap-2'>
                        <dt className='text-muted-foreground'>Frete</dt>
                        <dd className='font-mono tabular-nums'>
                          {formatCurrencyCents(delivery.shippingCents)}
                        </dd>
                      </div>
                      <div className='flex items-center justify-between gap-2'>
                        <dt className='text-muted-foreground'>Rastreio</dt>
                        <dd className='font-mono'>
                          {delivery.trackingCode ?? 'Aguardando emissão'}
                        </dd>
                      </div>
                      <div className='flex items-center justify-between gap-2'>
                        <dt className='text-muted-foreground'>
                          Previsão / Entrega
                        </dt>
                        <dd className='font-medium'>
                          {delivery.estimatedOrDeliveredAt}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className='space-y-3 rounded-md border border-border p-3.5'>
                  <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                    Ações do Pedido
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    {delivery.stage === 'confeccao' && (
                      <Button
                        type='button'
                        size='sm'
                        onClick={() => generateLabel(delivery.id)}
                      >
                        <Tag className='size-3.5' aria-hidden='true' />
                        Gerar etiqueta
                      </Button>
                    )}
                    {delivery.trackingCode && (
                      <Button
                        type='button'
                        variant='outline'
                        size='sm'
                        onClick={() => printShippingLabel10x15(delivery)}
                      >
                        <Printer className='size-3.5' aria-hidden='true' />
                        Imprimir 10×15
                      </Button>
                    )}
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      disabled={!delivery.trackingCode}
                      onClick={handleCopyTracking}
                    >
                      <Copy className='size-3.5' aria-hidden='true' />
                      Copiar rastreio
                    </Button>

                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      disabled={
                        delivery.stage !== 'em_transito' ||
                        !delivery.trackingCode
                      }
                      onClick={() => resendTracking(delivery.id)}
                    >
                      <Send className='size-3.5' aria-hidden='true' />
                      Reenviar rastreio
                    </Button>

                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={() => setReportingIncident((prev) => !prev)}
                    >
                      <AlertTriangle className='size-3.5' aria-hidden='true' />
                      Reportar ocorrência
                    </Button>
                  </div>

                  {reportingIncident && (
                    <div className='space-y-2.5 rounded-md border border-border bg-muted/50 p-3 text-xs'>
                      <p className='font-medium text-foreground'>
                        Descreva a ocorrência para o operador
                      </p>
                      <Input
                        value={incidentText}
                        onChange={(e) => setIncidentText(e.target.value)}
                        placeholder='Ex.: Extravio, embalagem danificada ou endereço incorreto'
                        aria-label='Descrição da ocorrência'
                        className='h-8 bg-background text-xs'
                      />
                      <div className='flex flex-wrap gap-2'>
                        <Button
                          type='button'
                          size='sm'
                          disabled={!incidentText.trim()}
                          onClick={() => {
                            reportIncident(delivery.id, incidentText.trim())
                            setIncidentText('')
                            setReportingIncident(false)
                          }}
                        >
                          Registrar ocorrência
                        </Button>
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          onClick={() => {
                            setIncidentText('')
                            setReportingIncident(false)
                          }}
                        >
                          Voltar
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className='space-y-3 rounded-md border border-border p-4 text-xs'>
                <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                  Resumo financeiro do pedido
                </div>
                <dl className='space-y-1.5'>
                  <div className='flex items-center justify-between'>
                    <dt className='text-muted-foreground'>Ciclo</dt>
                    <dd>{displayCycle || '—'}</dd>
                  </div>
                  <div className='flex items-center justify-between'>
                    <dt className='text-muted-foreground'>Emitido em</dt>
                    <dd className='font-mono'>{subscriberOrder?.date ?? '—'}</dd>
                  </div>
                  {subscriberOrder && (
                    <>
                      <div className='flex items-center justify-between'>
                        <dt className='text-muted-foreground'>Valor bruto</dt>
                        <dd className='font-mono tabular-nums'>
                          {formatCurrencyCents(subscriberOrder.grossCents)}
                        </dd>
                      </div>
                      <div className='flex items-center justify-between'>
                        <dt className='text-muted-foreground'>Valor líquido</dt>
                        <dd className='font-mono tabular-nums'>
                          {formatCurrencyCents(subscriberOrder.netCents)}
                        </dd>
                      </div>
                    </>
                  )}
                </dl>
              </div>
            )}
          </>
        )}

        {activeTab === 'rastreio' && (
          <>
            {delivery?.trackingEvents && delivery.trackingEvents.length > 0 ? (
              <div className='space-y-3 rounded-md border border-border p-3.5'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                    Movimentação na transportadora
                  </div>
                  <span className='text-[11px] text-muted-foreground'>
                    {delivery.carrier} · {delivery.trackingEvents.length}{' '}
                    atualizações
                  </span>
                </div>

                <ol className='relative ml-1.5 space-y-3.5 border-l border-border pl-4'>
                  {delivery.trackingEvents.map((ev, index) => {
                    const isLatest = index === 0
                    return (
                      <li key={ev.id} className='relative space-y-0.5 text-xs'>
                        <span
                          aria-hidden='true'
                          className={cn(
                            'absolute top-1 -left-[21px] size-2.5 rounded-full ring-2 ring-background',
                            isLatest &&
                              delivery.stage === 'entregue' &&
                              'bg-success',
                            isLatest &&
                              delivery.stage !== 'entregue' &&
                              'bg-primary',
                            !isLatest && 'bg-muted-foreground/40'
                          )}
                        />
                        <div className='flex flex-wrap items-baseline justify-between gap-2'>
                          <span
                            className={cn(
                              'font-medium',
                              isLatest
                                ? 'font-semibold text-foreground'
                                : 'text-foreground/85'
                            )}
                          >
                            {ev.title}
                          </span>
                          <span className='font-mono text-[11px] text-muted-foreground'>
                            {ev.dateTime}
                          </span>
                        </div>
                        <div className='flex items-center gap-1 text-[11px] text-muted-foreground'>
                          <MapPin
                            className='size-3 shrink-0'
                            aria-hidden='true'
                          />
                          <span>{ev.location}</span>
                        </div>
                        {ev.detail && (
                          <p className='text-[11px] text-muted-foreground'>
                            {ev.detail}
                          </p>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </div>
            ) : delivery?.stage === 'etiqueta' ? (
              <div className='rounded-md border border-dashed border-border px-4 py-8 text-center text-xs text-muted-foreground'>
                Etiqueta emitida. O histórico de movimentação da transportadora
                aparecerá aqui assim que o pacote for postado.
              </div>
            ) : (
              <div className='rounded-md border border-dashed border-border px-4 py-8 text-center text-xs text-muted-foreground'>
                Rastreamento disponível após a postagem do pedido na
                transportadora.
              </div>
            )}
          </>
        )}

        {activeTab === 'avaliacao' && (
          <>
            {review ? (
              <div className='space-y-4'>
                <div className='space-y-2.5 rounded-md border border-border p-3.5 text-xs'>
                  <div className='flex flex-wrap items-center justify-between gap-2'>
                    <div className='flex items-center gap-2'>
                      <StarsRow rating={review.rating} />
                      <span className='font-mono font-semibold text-foreground'>
                        {review.rating},0 / 5,0
                      </span>
                      {review.highlighted && (
                        <Badge variant='brand'>Destaque</Badge>
                      )}
                      {!review.partnerReply && (
                        <Badge variant='warning'>Sem resposta</Badge>
                      )}
                    </div>
                    <span className='text-[11px] text-muted-foreground'>
                      {review.date}
                    </span>
                  </div>
                  <p className='leading-relaxed text-foreground'>
                    “{review.comment}”
                  </p>
                  <PhotoGallery
                    photos={review.photos}
                    onOpenLightbox={onOpenLightbox}
                  />
                  <div className='pt-1'>
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={() => toggleReviewHighlight(review.id)}
                    >
                      <Sparkles className='size-3.5' aria-hidden='true' />
                      {review.highlighted
                        ? 'Remover destaque'
                        : 'Destacar avaliação'}
                    </Button>
                  </div>
                </div>

                <div
                  className={cn(
                    'space-y-2.5 rounded-md border p-3.5 text-xs',
                    review.partnerReply
                      ? 'border-border'
                      : 'border-warning-border bg-warning-soft/35'
                  )}
                >
                  <div className='flex flex-wrap items-center justify-between gap-2'>
                    <span className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                      Resposta do clube
                    </span>
                    {review.repliedAt ? (
                      <span className='text-[11px] text-muted-foreground'>
                        Respondida em {review.repliedAt}
                      </span>
                    ) : (
                      <Badge variant='warning'>Pendente</Badge>
                    )}
                  </div>

                  {review.partnerReply ? (
                    <p className='rounded-md bg-muted/50 px-3 py-2.5 leading-relaxed text-foreground'>
                      {review.partnerReply}
                    </p>
                  ) : (
                    <div className='space-y-2.5'>
                      <p className='text-xs text-warning-foreground'>
                        Esta avaliação ainda não foi respondida pelo clube.
                      </p>
                      <Input
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder='Escreva uma resposta para o assinante...'
                        aria-label='Resposta do clube'
                        className='h-8 bg-background text-xs'
                      />
                      <Button
                        type='button'
                        size='sm'
                        disabled={!replyText.trim()}
                        onClick={() => {
                          saveReviewReply(review.id, replyText.trim())
                          setReplyText('')
                        }}
                      >
                        <MessageSquareReply
                          className='size-3.5'
                          aria-hidden='true'
                        />
                        Enviar resposta
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ) : delivery?.stage === 'entregue' ? (
              <div className='rounded-md border border-dashed border-border px-4 py-8 text-center text-xs text-muted-foreground'>
                Sem avaliação registrada para este pedido. O assinante ainda não
                enviou nota ou comentário após o recebimento.
              </div>
            ) : (
              <div className='rounded-md border border-dashed border-border px-4 py-8 text-center text-xs text-muted-foreground'>
                A avaliação ficará disponível após a entrega do pedido ao
                destinatário.
              </div>
            )}
          </>
        )}
      </div>

      <DialogFooter className='border-t border-border px-5 py-3.5 sm:justify-end'>
        <Button type='button' variant='outline' size='sm' onClick={onClose}>
          Fechar
        </Button>
      </DialogFooter>
    </>
  )
}
