import { toast } from 'sonner'
import { create } from 'zustand'
import {
  INITIAL_COMPLAINTS,
  type Complaint,
  type ComplaintResolutionAction,
} from '@/features/complaints/data/mock-complaints'
import {
  INITIAL_FINANCE_TRANSACTIONS,
  INITIAL_AVAILABLE_BALANCE_CENTS,
  INITIAL_PENDING_BALANCE_CENTS,
  type FinanceTransaction,
} from '@/features/finance/data/mock-finance'
import {
  INITIAL_ALLOWED_ORIGINS,
  INITIAL_API_KEYS,
  INITIAL_CONNECTED_SITES,
  INITIAL_INTEGRATION_LOGS,
  WEBHOOK_EVENTS_CATALOG,
  type AllowedOriginRecord,
  type ApiKeyRecord,
  type ConnectedSite,
  type IntegrationLogRecord,
} from '@/features/integrations/data/mock-integrations'
import {
  INITIAL_DELIVERIES,
  type Delivery,
} from '@/features/deliveries/data/mock-deliveries'
import {
  INITIAL_INVENTORY,
  INITIAL_INVENTORY_CATEGORIES,
  INITIAL_INVENTORY_SUPPLIERS,
  INITIAL_STOCK_MOVEMENTS,
  type InventoryCategoryItem,
  type InventoryItem,
  type InventorySupplier,
  type StockMovement,
  type StockMovementType,
} from '@/features/inventory/data/mock-inventory'
import {
  INITIAL_PLANS,
  type SubscriptionPlan,
} from '@/features/plans/data/mock-plans'
import {
  INITIAL_REVIEWS,
  type Review,
} from '@/features/reviews/data/mock-reviews'
import {
  INITIAL_SUBSCRIBERS,
  PAYMENT_METHOD_LABELS,
  type Subscriber,
} from '@/features/subscribers/data/mock-subscribers'

function buildTrackingCode(orderCode: string): string {
  const digits = orderCode.replace(/\D/g, '').padStart(4, '0').slice(-4)
  return `ME-BR8845${digits}`
}

function formatNowDate(): string {
  return new Date().toLocaleDateString('pt-BR')
}

function formatNowDateTime(): string {
  const now = new Date()
  const d = now.toLocaleDateString('pt-BR')
  const t = now.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${d} ${t}`
}

interface CrmDataState {
  subscribers: Subscriber[]
  deliveries: Delivery[]
  reviews: Review[]
  inventory: InventoryItem[]
  inventoryCategories: InventoryCategoryItem[]
  inventorySuppliers: InventorySupplier[]
  stockMovements: StockMovement[]
  complaints: Complaint[]
  plans: SubscriptionPlan[]
  togglePauseSubscriber: (subscriberId: string) => void
  resendBilling: (subscriberId: string) => void
  requestLgpd: (subscriberId: string) => void
  cancelSubscription: (subscriberId: string, reason: string) => void
  generateLabel: (deliveryId: string) => void
  generateLabelsBatch: () => void
  resendTracking: (deliveryId: string) => void
  reportIncident: (deliveryId: string, note: string) => void
  saveReviewReply: (reviewId: string, reply: string) => void
  toggleReviewHighlight: (reviewId: string) => void
  registerStockMovement: (
    itemId: string,
    type: StockMovementType,
    amount: number,
    reason: string
  ) => void
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'updatedAt'>) => void
  updateInventoryItem: (
    itemId: string,
    patch: {
      name: string
      categoryId: string
      supplierId: string | null
      minQuantity: number
      unit: string
      unitCostCents?: number
    }
  ) => void
  addInventoryCategory: (cat: Omit<InventoryCategoryItem, 'id'>) => void
  updateInventoryCategory: (
    categoryId: string,
    patch: Omit<InventoryCategoryItem, 'id'>
  ) => void
  deleteInventoryCategory: (
    categoryId: string,
    migrateToCategoryId?: string
  ) => void
  addInventorySupplier: (sup: Omit<InventorySupplier, 'id'>) => void
  updateInventorySupplier: (
    supplierId: string,
    patch: Omit<InventorySupplier, 'id'>
  ) => void
  deleteInventorySupplier: (supplierId: string) => void
  startComplaintAnalysis: (complaintId: string) => void
  requestCustomerReply: (complaintId: string, message: string) => void
  resolveComplaint: (
    complaintId: string,
    payload: {
      action: ComplaintResolutionAction
      message: string
      amountCents?: number
    }
  ) => void
  reopenComplaint: (complaintId: string) => void
  addPlan: (input: Omit<SubscriptionPlan, 'id' | 'updatedAt'>) => void
  updatePlan: (
    planId: string,
    patch: Omit<SubscriptionPlan, 'id' | 'updatedAt' | 'tierKey'>
  ) => void
  togglePlanStatus: (planId: string) => void
  availableBalanceCents: number
  pendingBalanceCents: number
  financeTransactions: FinanceTransaction[]
  requestWithdrawal: (amountCents: number, destination?: string) => void
  connectedSites: ConnectedSite[]
  apiKeys: ApiKeyRecord[]
  allowedOrigins: AllowedOriginRecord[]
  webhookSecretSuffix: string
  integrationLogs: IntegrationLogRecord[]
  addConnectedSite: (
    site: Omit<ConnectedSite, 'id' | 'lastActivityAt' | 'status'>
  ) => void
  updateConnectedSite: (
    siteId: string,
    patch: Omit<ConnectedSite, 'id' | 'lastActivityAt' | 'status'>
  ) => void
  toggleSiteStatus: (siteId: string) => void
  removeConnectedSite: (siteId: string) => void
  addApiKey: (input: Omit<ApiKeyRecord, 'id' | 'masked'>) => void
  revokeApiKey: (keyId: string) => void
  addAllowedOrigin: (input: Omit<AllowedOriginRecord, 'id'>) => void
  removeAllowedOrigin: (originId: string) => void
  rotateWebhookSecret: () => void
  triggerWebhookTest: (event: string) => void
  retryIntegrationLog: (logId: string) => void
}

export const useCrmDataStore = create<CrmDataState>((set, get) => ({
  subscribers: structuredClone(INITIAL_SUBSCRIBERS),
  deliveries: structuredClone(INITIAL_DELIVERIES),
  reviews: structuredClone(INITIAL_REVIEWS),
  inventory: structuredClone(INITIAL_INVENTORY),
  inventoryCategories: structuredClone(INITIAL_INVENTORY_CATEGORIES),
  inventorySuppliers: structuredClone(INITIAL_INVENTORY_SUPPLIERS),
  stockMovements: structuredClone(INITIAL_STOCK_MOVEMENTS),
  complaints: structuredClone(INITIAL_COMPLAINTS),
  plans: structuredClone(INITIAL_PLANS),
  availableBalanceCents: INITIAL_AVAILABLE_BALANCE_CENTS,
  pendingBalanceCents: INITIAL_PENDING_BALANCE_CENTS,
  financeTransactions: structuredClone(INITIAL_FINANCE_TRANSACTIONS),
  connectedSites: structuredClone(INITIAL_CONNECTED_SITES),
  apiKeys: structuredClone(INITIAL_API_KEYS),
  allowedOrigins: structuredClone(INITIAL_ALLOWED_ORIGINS),
  webhookSecretSuffix: 'a71d',
  integrationLogs: structuredClone(INITIAL_INTEGRATION_LOGS),

  togglePauseSubscriber: (subscriberId) =>
    set((state) => ({
      subscribers: state.subscribers.map((sub) => {
        if (sub.id !== subscriberId || sub.status === 'cancelado') return sub
        const nextStatus = sub.status === 'pausado' ? 'ativo' : 'pausado'
        toast.success(
          nextStatus === 'pausado'
            ? `Ciclo de ${sub.maskedName} pausado.`
            : `Assinatura de ${sub.maskedName} reativada.`
        )
        return { ...sub, status: nextStatus }
      }),
    })),

  resendBilling: (subscriberId) => {
    const target = get().subscribers.find((s) => s.id === subscriberId)
    if (!target || target.status === 'cancelado') return
    toast.success(
      `Cobrança reenviada para ${target.maskedName} (${PAYMENT_METHOD_LABELS[target.paymentMethod]}).`
    )
  },

  requestLgpd: (subscriberId) =>
    set((state) => ({
      subscribers: state.subscribers.map((sub) => {
        if (sub.id !== subscriberId || sub.lgpdRequested) return sub
        toast.info(`Solicitação LGPD registrada para ${sub.maskedName}.`)
        return { ...sub, lgpdRequested: true }
      }),
    })),

  cancelSubscription: (subscriberId, reason) =>
    set((state) => ({
      subscribers: state.subscribers.map((sub) => {
        if (sub.id !== subscriberId || sub.status === 'cancelado') return sub
        toast.success(`Assinatura de ${sub.maskedName} cancelada.`)
        return {
          ...sub,
          status: 'cancelado',
          nextBillingAt: null,
          cancelReason:
            reason.trim() || 'Cancelamento solicitado no Portal do Parceiro.',
        }
      }),
    })),

  generateLabel: (deliveryId) =>
    set((state) => ({
      deliveries: state.deliveries.map((del) => {
        if (del.id !== deliveryId || del.stage !== 'confeccao') return del
        const trackingCode = del.trackingCode ?? buildTrackingCode(del.orderCode)
        toast.success(
          `Etiqueta gerada para ${del.orderCode} (${trackingCode}).`
        )
        return {
          ...del,
          stage: 'etiqueta',
          stageStep: 4,
          trackingCode,
        }
      }),
    })),

  generateLabelsBatch: () =>
    set((state) => {
      let generated = 0
      const deliveries = state.deliveries.map((del) => {
        if (del.stage !== 'confeccao') return del
        generated++
        return {
          ...del,
          stage: 'etiqueta' as const,
          stageStep: 4 as const,
          trackingCode: del.trackingCode ?? buildTrackingCode(del.orderCode),
        }
      })
      if (generated > 0) {
        toast.success(`${generated} etiqueta(s) gerada(s) em lote.`)
      }
      return { deliveries }
    }),

  resendTracking: (deliveryId) => {
    const target = get().deliveries.find((d) => d.id === deliveryId)
    if (!target || !target.trackingCode) return
    toast.success(
      `Rastreio ${target.trackingCode} reenviado para ${target.subscriberName}.`
    )
  },

  reportIncident: (deliveryId, note) =>
    set((state) => {
      const target = state.deliveries.find((d) => d.id === deliveryId)
      if (!target) return state
      const nextNum = 1019 + state.complaints.length
      const newComplaint: Complaint = {
        id: `cmp-${Date.now()}`,
        protocol: `REC-${nextNum}`,
        createdAt: formatNowDate(),
        subscriberName: target.subscriberName,
        cityUf: target.cityUf,
        orderCode: target.orderCode,
        reason: 'avaria',
        priority: 'alta',
        status: 'aberto',
        description: note,
        messages: [
          {
            id: `m-${Date.now()}`,
            author: 'cliente',
            text: note,
            dateTime: formatNowDateTime(),
          },
        ],
        source: 'entrega',
      }
      toast.info(
        `Ocorrência registrada no pedido ${target.orderCode} (${newComplaint.protocol}).`
      )
      return {
        deliveries: state.deliveries.map((del) =>
          del.id === deliveryId ? { ...del, incidentNote: note } : del
        ),
        complaints: [newComplaint, ...state.complaints],
      }
    }),

  saveReviewReply: (reviewId, reply) =>
    set((state) => ({
      reviews: state.reviews.map((rev) => {
        if (rev.id !== reviewId || rev.partnerReply) return rev
        toast.success('Resposta publicada com sucesso.')
        return { ...rev, partnerReply: reply, repliedAt: formatNowDate() }
      }),
    })),

  toggleReviewHighlight: (reviewId) =>
    set((state) => ({
      reviews: state.reviews.map((rev) => {
        if (rev.id !== reviewId) return rev
        const next = !rev.highlighted
        toast.info(
          next ? 'Avaliação marcada como destaque.' : 'Destaque removido.'
        )
        return { ...rev, highlighted: next }
      }),
    })),

  registerStockMovement: (itemId, type, amount, reason) =>
    set((state) => {
      const target = state.inventory.find((i) => i.id === itemId)
      if (!target) return state
      if (type !== 'ajuste' && amount <= 0) return state
      if (type === 'ajuste' && amount < 0) return state

      const previousQty = target.quantity
      const nextQty =
        type === 'entrada'
          ? previousQty + amount
          : type === 'saida'
            ? Math.max(0, previousQty - amount)
            : Math.max(0, amount)
      const delta = nextQty - previousQty

      const today = formatNowDate()
      const movement: StockMovement = {
        id: `mov-${Date.now()}`,
        itemId,
        type,
        delta,
        previousQty,
        nextQty,
        reason:
          reason.trim() ||
          (type === 'entrada'
            ? 'Reposição de estoque'
            : type === 'saida'
              ? 'Saída avulsa'
              : 'Ajuste de inventário'),
        dateTime: formatNowDateTime(),
      }

      const inventory = state.inventory.map((i) =>
        i.id === itemId ? { ...i, quantity: nextQty, updatedAt: today } : i
      )

      let unlockedCount = 0
      const deliveries = state.deliveries.map((del) => {
        if (
          nextQty > 0 &&
          del.stage === 'falta_insumo' &&
          del.blockedSku === target.sku
        ) {
          unlockedCount++
          return {
            ...del,
            stage: 'confeccao' as const,
            stageStep: 3 as const,
            blockedSku: undefined,
            stockAlert: undefined,
            estimatedOrDeliveredAt: 'Prev. em cálculo',
          }
        }
        return del
      })

      if (unlockedCount > 0) {
        toast.success(
          `${target.name} atualizado (${nextQty} ${target.unit}). ${unlockedCount} pedido(s) liberado(s) para confecção.`
        )
      } else {
        toast.success(
          `Movimentação registrada em ${target.name} (${nextQty} ${target.unit}).`
        )
      }

      return {
        inventory,
        deliveries,
        stockMovements: [movement, ...state.stockMovements],
      }
    }),

  addInventoryItem: (item) =>
    set((state) => {
      const newItem: InventoryItem = {
        ...item,
        id: `inv-${Date.now()}`,
        updatedAt: formatNowDate(),
      }
      toast.success(`Insumo "${item.name}" cadastrado.`)
      return { inventory: [newItem, ...state.inventory] }
    }),

  updateInventoryItem: (itemId, patch) =>
    set((state) => {
      toast.success('Insumo atualizado.')
      return {
        inventory: state.inventory.map((i) =>
          i.id === itemId ? { ...i, ...patch, updatedAt: formatNowDate() } : i
        ),
      }
    }),

  addInventoryCategory: (cat) =>
    set((state) => {
      const created: InventoryCategoryItem = {
        ...cat,
        id: `cat-${Date.now()}`,
      }
      toast.success(`Categoria "${cat.name}" criada.`)
      return { inventoryCategories: [...state.inventoryCategories, created] }
    }),

  updateInventoryCategory: (categoryId, patch) =>
    set((state) => {
      toast.success(`Categoria "${patch.name}" atualizada.`)
      return {
        inventoryCategories: state.inventoryCategories.map((c) =>
          c.id === categoryId ? { ...c, ...patch } : c
        ),
      }
    }),

  deleteInventoryCategory: (categoryId, migrateToCategoryId) =>
    set((state) => {
      if (state.inventoryCategories.length <= 1) {
        toast.error('Mantenha pelo menos uma categoria cadastrada.')
        return state
      }
      const hasLinked = state.inventory.some((i) => i.categoryId === categoryId)
      if (hasLinked && !migrateToCategoryId) {
        toast.error('Selecione uma categoria de destino para migrar os insumos.')
        return state
      }
      const inventory = hasLinked
        ? state.inventory.map((i) =>
            i.categoryId === categoryId
              ? { ...i, categoryId: migrateToCategoryId! }
              : i
          )
        : state.inventory
      toast.success('Categoria removida.')
      return {
        inventory,
        inventoryCategories: state.inventoryCategories.filter(
          (c) => c.id !== categoryId
        ),
      }
    }),

  addInventorySupplier: (sup) =>
    set((state) => {
      const created: InventorySupplier = {
        ...sup,
        id: `sup-${Date.now()}`,
      }
      toast.success(`Fornecedor "${sup.name}" cadastrado.`)
      return { inventorySuppliers: [...state.inventorySuppliers, created] }
    }),

  updateInventorySupplier: (supplierId, patch) =>
    set((state) => {
      toast.success(`Fornecedor "${patch.name}" atualizado.`)
      return {
        inventorySuppliers: state.inventorySuppliers.map((s) =>
          s.id === supplierId ? { ...s, ...patch } : s
        ),
      }
    }),

  deleteInventorySupplier: (supplierId) =>
    set((state) => {
      toast.success('Fornecedor removido.')
      return {
        inventory: state.inventory.map((i) =>
          i.supplierId === supplierId ? { ...i, supplierId: null } : i
        ),
        inventorySuppliers: state.inventorySuppliers.filter(
          (s) => s.id !== supplierId
        ),
      }
    }),

  startComplaintAnalysis: (complaintId) =>
    set((state) => {
      toast.info('Reclamação em análise.')
      return {
        complaints: state.complaints.map((c) =>
          c.id === complaintId ? { ...c, status: 'em_analise' } : c
        ),
      }
    }),

  requestCustomerReply: (complaintId, message) =>
    set((state) => {
      const text = message.trim()
      if (!text) return state
      toast.info('Mensagem enviada ao cliente. Aguardando retorno.')
      return {
        complaints: state.complaints.map((c) =>
          c.id === complaintId
            ? {
                ...c,
                status: 'aguardando_cliente',
                messages: [
                  ...c.messages,
                  {
                    id: `m-${Date.now()}`,
                    author: 'clube',
                    text,
                    dateTime: formatNowDateTime(),
                  },
                ],
              }
            : c
        ),
      }
    }),

  resolveComplaint: (complaintId, { action, message, amountCents }) =>
    set((state) => {
      const target = state.complaints.find((c) => c.id === complaintId)
      if (!target) return state

      const today = formatNowDate()
      const nowTime = formatNowDateTime()
      const note = message.trim()

      let nextDeliveries = state.deliveries
      let replacementOrderCode: string | undefined

      if (action === 'reenvio') {
        const baseDigits = (target.orderCode ?? target.protocol)
          .replace(/\D/g, '')
          .padStart(4, '0')
          .slice(-4)
        replacementOrderCode = `PED-REP-${baseDigits}`
        const originalDel = target.orderCode
          ? state.deliveries.find((d) => d.orderCode === target.orderCode)
          : undefined
        const sub = state.subscribers.find(
          (s) => s.maskedName === target.subscriberName
        )

        const replacementDelivery: Delivery = {
          id: `del-rep-${Date.now()}`,
          orderCode: replacementOrderCode,
          cycle: 'Reposição',
          subscriberName: target.subscriberName,
          cityUf: target.cityUf,
          tier: originalDel?.tier ?? sub?.tier ?? 'essencial',
          planName:
            originalDel?.planName ?? sub?.planName ?? 'Clube Café Especial',
          itemsSummary:
            originalDel?.itemsSummary ?? 'Reposição de pacote sem custo',
          carrier: originalDel?.carrier ?? 'Jadlog .Package',
          shippingCents: 0,
          stage: 'pedido_feito',
          stageStep: 1,
          createdAt: today,
          estimatedOrDeliveredAt: 'Prev. em cálculo',
        }
        nextDeliveries = [replacementDelivery, ...state.deliveries]
      }

      const nextStatus = action === 'recusar' ? 'recusado' : 'resolvido'

      if (action === 'reenvio') {
        toast.success(
          `Pedido de reposição ${replacementOrderCode} criado em Entregas.`
        )
      } else if (action === 'recusar') {
        toast.info(`Reclamação ${target.protocol} encerrada como recusada.`)
      } else {
        toast.success(`Reclamação ${target.protocol} resolvida.`)
      }

      return {
        deliveries: nextDeliveries,
        complaints: state.complaints.map((c) => {
          if (c.id !== complaintId) return c
          const nextMessages = note
            ? [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  author: 'clube' as const,
                  text: note,
                  dateTime: nowTime,
                },
              ]
            : c.messages

          return {
            ...c,
            status: nextStatus,
            resolutionAction: action,
            resolutionAmountCents: amountCents,
            resolutionNote: note || c.resolutionNote || 'Tratativa concluída.',
            replacementOrderCode:
              replacementOrderCode ?? c.replacementOrderCode,
            resolvedAt: today,
            messages: nextMessages,
          }
        }),
      }
    }),

  reopenComplaint: (complaintId) =>
    set((state) => {
      toast.info('Reclamação reaberta para análise.')
      return {
        complaints: state.complaints.map((c) =>
          c.id === complaintId
            ? { ...c, status: 'em_analise', resolvedAt: undefined }
            : c
        ),
      }
    }),

  addPlan: (input) =>
    set((state) => {
      const created: SubscriptionPlan = {
        ...input,
        id: `plan-${Date.now()}`,
        updatedAt: formatNowDate(),
      }
      toast.success(`Plano "${created.name}" criado.`)
      return { plans: [...state.plans, created] }
    }),

  updatePlan: (planId, patch) =>
    set((state) => {
      toast.success(`Plano "${patch.name}" atualizado.`)
      return {
        plans: state.plans.map((p) =>
          p.id === planId ? { ...p, ...patch, updatedAt: formatNowDate() } : p
        ),
      }
    }),

  togglePlanStatus: (planId) =>
    set((state) => ({
      plans: state.plans.map((p) => {
        if (p.id !== planId) return p
        const nextStatus = p.status === 'ativo' ? 'pausado' : 'ativo'
        toast.success(
          nextStatus === 'pausado'
            ? `Plano "${p.name}" pausado.`
            : `Plano "${p.name}" ativado.`
        )
        return { ...p, status: nextStatus, updatedAt: formatNowDate() }
      }),
    })),

  requestWithdrawal: (amountCents, destination = 'Banco Itaú (CC 88421-0)') =>
    set((state) => {
      if (amountCents <= 0 || amountCents > state.availableBalanceCents) {
        return state
      }
      const nextCodeNum = 9049 + state.financeTransactions.length
      const tx: FinanceTransaction = {
        id: `fin-${Date.now()}`,
        code: `FIN-${nextCodeNum}`,
        dateTime: formatNowDateTime(),
        description: `Transferência Pix · ${destination}`,
        type: 'saque',
        method: 'Pix D+0',
        grossCents: -amountCents,
        feeCents: 0,
        netCents: -amountCents,
        status: 'processando',
      }
      toast.success(
        `Saque de R$ ${(amountCents / 100).toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} solicitado via Pix.`
      )
      return {
        availableBalanceCents: state.availableBalanceCents - amountCents,
        financeTransactions: [tx, ...state.financeTransactions],
      }
    }),

  addConnectedSite: (site) =>
    set((state) => {
      const created: ConnectedSite = {
        ...site,
        id: `site-${Date.now()}`,
        status: 'conectado',
        lastActivityAt: 'agora mesmo',
      }
      toast.success(`Site "${created.name}" conectado.`)
      return { connectedSites: [created, ...state.connectedSites] }
    }),

  updateConnectedSite: (siteId, patch) =>
    set((state) => {
      toast.success(`Configurações de "${patch.name}" atualizadas.`)
      return {
        connectedSites: state.connectedSites.map((s) =>
          s.id === siteId
            ? { ...s, ...patch, lastActivityAt: 'agora mesmo' }
            : s
        ),
      }
    }),

  toggleSiteStatus: (siteId) =>
    set((state) => ({
      connectedSites: state.connectedSites.map((s) => {
        if (s.id !== siteId) return s
        const nextStatus =
          s.status === 'conectado' ? 'desconectado' : 'conectado'
        toast.success(
          nextStatus === 'conectado'
            ? `Conexão de "${s.name}" ativada.`
            : `Conexão de "${s.name}" pausada.`
        )
        return { ...s, status: nextStatus }
      }),
    })),

  removeConnectedSite: (siteId) =>
    set((state) => {
      toast.success('Site removido da lista de integrações.')
      return {
        connectedSites: state.connectedSites.filter((s) => s.id !== siteId),
      }
    }),

  addApiKey: (input) =>
    set((state) => {
      const prefix = input.env === 'live' ? 'sf_live_••••' : 'sf_test_••••'
      const suffix = crypto.randomUUID().slice(0, 4)
      const created: ApiKeyRecord = {
        id: `k-${Date.now()}`,
        masked: `${prefix}${suffix}`,
        ...input,
      }
      toast.success(`Chave "${created.name}" gerada.`)
      return { apiKeys: [created, ...state.apiKeys] }
    }),

  revokeApiKey: (keyId) =>
    set((state) => {
      toast.success('Chave revogada.')
      return { apiKeys: state.apiKeys.filter((k) => k.id !== keyId) }
    }),

  addAllowedOrigin: (input) =>
    set((state) => {
      const created: AllowedOriginRecord = {
        id: `orig-${Date.now()}`,
        ...input,
      }
      toast.success('Domínio autorizado.')
      return { allowedOrigins: [...state.allowedOrigins, created] }
    }),

  removeAllowedOrigin: (originId) =>
    set((state) => {
      toast.success('Domínio removido.')
      return {
        allowedOrigins: state.allowedOrigins.filter((o) => o.id !== originId),
      }
    }),

  rotateWebhookSecret: () =>
    set(() => {
      const nextSuffix = crypto.randomUUID().slice(0, 4)
      toast.success(
        'Segredo de assinatura rotacionado (exibição mascarada por segurança).'
      )
      return { webhookSecretSuffix: nextSuffix }
    }),

  triggerWebhookTest: (event) =>
    set((state) => {
      const eventDoc = WEBHOOK_EVENTS_CATALOG.find((e) => e.event === event)
      const firstActiveSite =
        state.connectedSites.find((s) => s.status === 'conectado')?.name ??
        'Loja Principal'
      const newLog: IntegrationLogRecord = {
        id: `log-${Date.now()}`,
        dateTime: formatNowDateTime(),
        channel: 'webhook',
        siteName: firstActiveSite,
        target: `${event} (teste)`,
        httpStatus: 200,
        latencyMs: 96,
        ok: true,
        payloadPreview: eventDoc?.samplePayload ?? `{"event":"${event}"}`,
      }
      toast.success(`Evento "${event}" enviado para ${firstActiveSite} (200).`)
      return { integrationLogs: [newLog, ...state.integrationLogs] }
    }),

  retryIntegrationLog: (logId) =>
    set((state) => {
      const target = state.integrationLogs.find((l) => l.id === logId)
      if (!target) return state
      toast.success(`Evento "${target.target}" reenviado com sucesso.`)
      return {
        integrationLogs: state.integrationLogs.map((l) =>
          l.id === logId
            ? {
                ...l,
                dateTime: formatNowDateTime(),
                httpStatus: 200,
                latencyMs: 112,
                ok: true,
              }
            : l
        ),
      }
    }),
}))
