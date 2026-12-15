export type SiteEnvironment = 'producao' | 'homologacao'
export type SiteModuleKey =
  | 'checkout'
  | 'status_rastreio'
  | 'avaliacoes'
  | 'reclamacoes'

export interface ConnectedSite {
  id: string
  name: string
  originUrl: string
  env: SiteEnvironment
  apiKeyMasked: string
  modules: SiteModuleKey[]
  webhookUrl: string
  webhookEvents: string[]
  status: 'conectado' | 'desconectado'
  lastActivityAt: string
}

export interface ApiKeyRecord {
  id: string
  name: string
  masked: string
  env: 'live' | 'test'
  scopes: string[]
  exp: string
}

export interface AllowedOriginRecord {
  id: string
  url: string
  env: 'Produção' | 'Homologação'
  scope: string
}

export interface RestEndpointDoc {
  id: string
  method: 'GET' | 'POST'
  path: string
  auth: 'pk_live' | 'sk_live'
  group: string
  summary: string
  curlExample: string
  responseExample: string
}

export interface WebhookEventDoc {
  event: string
  group: string
  description: string
  samplePayload: string
}

export interface IntegrationLogRecord {
  id: string
  dateTime: string
  channel: 'api' | 'webhook'
  siteName: string
  target: string
  httpStatus: number
  latencyMs: number
  ok: boolean
  payloadPreview: string
}

export const SITE_MODULE_LABELS: Record<SiteModuleKey, string> = {
  checkout: 'Comprar & Frete',
  status_rastreio: 'Status & Rastreio',
  avaliacoes: 'Avaliações',
  reclamacoes: 'Reclamações',
}

export const SITE_ENV_LABELS: Record<SiteEnvironment, string> = {
  producao: 'Produção',
  homologacao: 'Homologação',
}

export const API_KEY_SCOPES = [
  'Comprar',
  'Frete',
  'Status',
  'Avaliações',
  'Reclamações',
  'Webhooks',
] as const

export const INITIAL_CONNECTED_SITES: ConnectedSite[] = [
  {
    id: 'site-1',
    name: 'Loja Principal',
    originUrl: 'https://caferaiz.com.br',
    env: 'producao',
    apiKeyMasked: 'sf_live_••••94a2',
    modules: ['checkout', 'status_rastreio', 'avaliacoes', 'reclamacoes'],
    webhookUrl: 'https://api.caferaiz.com.br/webhooks/subflow',
    webhookEvents: [
      'subscription.created',
      'invoice.pix_generated',
      'invoice.paid',
      'shipment.in_transit',
      'shipment.delivered',
    ],
    status: 'conectado',
    lastActivityAt: 'há 1 min',
  },
  {
    id: 'site-2',
    name: 'Checkout Dedicado',
    originUrl: 'https://checkout.caferaiz.com.br',
    env: 'producao',
    apiKeyMasked: 'sf_live_••••94a2',
    modules: ['checkout'],
    webhookUrl: 'https://api.caferaiz.com.br/webhooks/checkout',
    webhookEvents: ['subscription.created', 'invoice.pix_generated'],
    status: 'conectado',
    lastActivityAt: 'há 6 min',
  },
  {
    id: 'site-3',
    name: 'Ambiente Staging',
    originUrl: 'https://staging.caferaiz.com.br',
    env: 'homologacao',
    apiKeyMasked: 'sf_test_••••18c4',
    modules: ['checkout', 'status_rastreio', 'avaliacoes'],
    webhookUrl: 'https://staging-api.caferaiz.com.br/webhooks/subflow',
    webhookEvents: ['subscription.created', 'shipment.in_transit'],
    status: 'conectado',
    lastActivityAt: 'há 42 min',
  },
]

export const INITIAL_API_KEYS: ApiKeyRecord[] = [
  {
    id: 'k1',
    name: 'Produção · Site Principal',
    masked: 'sf_live_••••94a2',
    env: 'live',
    scopes: ['Comprar', 'Frete', 'Status', 'Avaliações', 'Webhooks'],
    exp: 'Sem expiração',
  },
  {
    id: 'k2',
    name: 'Homologação · Staging',
    masked: 'sf_test_••••18c4',
    env: 'test',
    scopes: ['Comprar', 'Frete', 'Status'],
    exp: '90 dias',
  },
]

export const INITIAL_ALLOWED_ORIGINS: AllowedOriginRecord[] = [
  {
    id: 'orig-1',
    url: 'https://caferaiz.com.br',
    env: 'Produção',
    scope: 'API Completa',
  },
  {
    id: 'orig-2',
    url: 'https://checkout.caferaiz.com.br',
    env: 'Produção',
    scope: 'Checkout e Frete',
  },
  {
    id: 'orig-3',
    url: 'https://staging.caferaiz.com.br',
    env: 'Homologação',
    scope: 'API Completa',
  },
]

export const REST_API_ENDPOINTS: RestEndpointDoc[] = [
  {
    id: 'ep-plans',
    method: 'GET',
    path: '/v1/public/plans',
    auth: 'pk_live',
    group: 'Vitrine',
    summary: 'Lista planos ativos, preços e composição para exibição no site.',
    curlExample: `curl -X GET "https://api.subflow.app/v1/public/plans" \\
  -H "Authorization: Bearer pk_live_••••94a2" \\
  -H "Origin: https://caferaiz.com.br"`,
    responseExample: `{
  "plans": [
    { "id": "plan-essencial", "name": "Clube Café Especial", "price_cents": 7990 },
    { "id": "plan-reserva", "name": "Edição Reserva", "price_cents": 13990 }
  ]
}`,
  },
  {
    id: 'ep-quote',
    method: 'POST',
    path: '/v1/public/shipping/quote',
    auth: 'pk_live',
    group: 'Frete',
    summary: 'Calcula frete por CEP e retorna quote_id com validade de 30 min.',
    curlExample: `curl -X POST "https://api.subflow.app/v1/public/shipping/quote" \\
  -H "Authorization: Bearer pk_live_••••94a2" \\
  -H "Content-Type: application/json" \\
  -d '{"plan_id": "plan-essencial", "destination_cep": "01310100"}'`,
    responseExample: `{
  "quote_id": "qt_0194b2f0",
  "expires_in_seconds": 1800,
  "options": [
    { "carrier": "Correios PAC", "price_cents": 1890, "days": 5 },
    { "carrier": "Jadlog Package", "price_cents": 2240, "days": 3 }
  ]
}`,
  },
  {
    id: 'ep-sub-create',
    method: 'POST',
    path: '/v1/subscriptions',
    auth: 'sk_live',
    group: 'Compra',
    summary: 'Cria assinatura (Cartão, Pix ou Boleto) com Idempotency-Key.',
    curlExample: `curl -X POST "https://api.subflow.app/v1/subscriptions" \\
  -H "Authorization: Bearer sf_live_••••94a2" \\
  -H "Idempotency-Key: 9f1c2e40-8b2a-4c11-9d21" \\
  -H "Content-Type: application/json" \\
  -d '{"plan_id": "plan-reserva", "quote_id": "qt_0194b2f0", "payment_method": "pix"}'`,
    responseExample: `{
  "subscription_id": "sub_88412",
  "status": "ativo",
  "first_order_code": "PED-2048",
  "pix_qr_code": "00020126580014br.gov.bcb.pix..."
}`,
  },
  {
    id: 'ep-shipments',
    method: 'GET',
    path: '/v1/subscriptions/:id/shipments',
    auth: 'sk_live',
    group: 'Status',
    summary: 'Retorna estágio do pedido e código de rastreio sem expor PII.',
    curlExample: `curl -X GET "https://api.subflow.app/v1/subscriptions/sub_88412/shipments" \\
  -H "Authorization: Bearer sf_live_••••94a2"`,
    responseExample: `{
  "subscription_id": "sub_88412",
  "shipments": [
    { "order_code": "PED-2048", "stage": "em_transito", "tracking_code": "ME-BR88452048" }
  ]
}`,
  },
  {
    id: 'ep-reviews',
    method: 'POST',
    path: '/v1/orders/:code/reviews',
    auth: 'sk_live',
    group: 'Avaliações',
    summary: 'Envia nota (1-5), comentário e fotos do pedido entregue.',
    curlExample: `curl -X POST "https://api.subflow.app/v1/orders/PED-2042/reviews" \\
  -H "Authorization: Bearer sf_live_••••94a2" \\
  -H "Content-Type: application/json" \\
  -d '{"rating": 5, "comment": "Torra impecável e entrega no prazo."}'`,
    responseExample: `{
  "review_id": "rev_402",
  "order_code": "PED-2042",
  "status": "published"
}`,
  },
  {
    id: 'ep-complaints',
    method: 'POST',
    path: '/v1/orders/:code/complaints',
    auth: 'sk_live',
    group: 'Reclamações',
    summary: 'Abre protocolo de reclamação vinculado ao pedido no SubFlow.',
    curlExample: `curl -X POST "https://api.subflow.app/v1/orders/PED-2045/complaints" \\
  -H "Authorization: Bearer sf_live_••••94a2" \\
  -H "Content-Type: application/json" \\
  -d '{"reason": "atraso", "description": "Pedido parado há 4 dias na transportadora."}'`,
    responseExample: `{
  "protocol": "REC-1021",
  "status": "aberto",
  "created_at": "14/12/2026 21:55"
}`,
  },
]

export const WEBHOOK_EVENTS_CATALOG: WebhookEventDoc[] = [
  {
    event: 'subscription.created',
    group: 'Assinatura',
    description: 'Disparado quando uma nova assinatura é criada e aprovada.',
    samplePayload: `// Header: X-SubFlow-Signature: sha256=9c4b1e...
{
  "event": "subscription.created",
  "site": "https://caferaiz.com.br",
  "subscription_id": "sub_88412",
  "plan_id": "plan-reserva",
  "status": "ativo"
}`,
  },
  {
    event: 'invoice.pix_generated',
    group: 'Cobrança',
    description: 'Envia código Pix Copia e Cola gerado na renovação mensal.',
    samplePayload: `// Header: X-SubFlow-Signature: sha256=4a8f21...
{
  "event": "invoice.pix_generated",
  "external_reference": "usr_site_981",
  "gross_amount_cents": 13990,
  "pix_qr_code": "00020126580014br.gov.bcb.pix..."
}`,
  },
  {
    event: 'invoice.paid',
    group: 'Cobrança',
    description: 'Confirma pagamento aprovado e libera o pedido para produção.',
    samplePayload: `// Header: X-SubFlow-Signature: sha256=7e10d2...
{
  "event": "invoice.paid",
  "order_code": "PED-2048",
  "net_amount_cents": 12790,
  "method": "pix"
}`,
  },
  {
    event: 'shipment.in_transit',
    group: 'Entrega',
    description: 'Notifica o site com código de rastreio após a postagem.',
    samplePayload: `// Header: X-SubFlow-Signature: sha256=1b33c9...
{
  "event": "shipment.in_transit",
  "order_code": "PED-2045",
  "carrier": "Jadlog",
  "tracking_code": "ME-BR88452045"
}`,
  },
  {
    event: 'shipment.delivered',
    group: 'Entrega',
    description: 'Confirma entrega ao assinante e libera janela de avaliação.',
    samplePayload: `// Header: X-SubFlow-Signature: sha256=6f99a1...
{
  "event": "shipment.delivered",
  "order_code": "PED-2042",
  "delivered_at": "11/12/2026 14:20"
}`,
  },
  {
    event: 'review.replied',
    group: 'Atendimento',
    description: 'Sincroniza resposta do clube em avaliação publicada no site.',
    samplePayload: `// Header: X-SubFlow-Signature: sha256=2d44e8...
{
  "event": "review.replied",
  "order_code": "PED-2042",
  "reply": "Obrigado pelo feedback, Rafael!"
}`,
  },
]

export const INITIAL_INTEGRATION_LOGS: IntegrationLogRecord[] = [
  {
    id: 'log-1',
    dateTime: '14/12/2026 21:54',
    channel: 'api',
    siteName: 'Loja Principal',
    target: 'POST /v1/subscriptions',
    httpStatus: 201,
    latencyMs: 134,
    ok: true,
    payloadPreview: REST_API_ENDPOINTS[2].responseExample,
  },
  {
    id: 'log-2',
    dateTime: '14/12/2026 21:49',
    channel: 'api',
    siteName: 'Checkout Dedicado',
    target: 'POST /v1/public/shipping/quote',
    httpStatus: 200,
    latencyMs: 88,
    ok: true,
    payloadPreview: REST_API_ENDPOINTS[1].responseExample,
  },
  {
    id: 'log-3',
    dateTime: '14/12/2026 21:38',
    channel: 'webhook',
    siteName: 'Loja Principal',
    target: 'shipment.in_transit (PED-2045)',
    httpStatus: 500,
    latencyMs: 1840,
    ok: false,
    payloadPreview: WEBHOOK_EVENTS_CATALOG[3].samplePayload,
  },
  {
    id: 'log-4',
    dateTime: '14/12/2026 21:22',
    channel: 'webhook',
    siteName: 'Loja Principal',
    target: 'invoice.paid (PED-2048)',
    httpStatus: 200,
    latencyMs: 112,
    ok: true,
    payloadPreview: WEBHOOK_EVENTS_CATALOG[2].samplePayload,
  },
  {
    id: 'log-5',
    dateTime: '14/12/2026 20:58',
    channel: 'api',
    siteName: 'Loja Principal',
    target: 'POST /v1/orders/PED-2042/reviews',
    httpStatus: 201,
    latencyMs: 96,
    ok: true,
    payloadPreview: REST_API_ENDPOINTS[4].responseExample,
  },
  {
    id: 'log-6',
    dateTime: '14/12/2026 20:15',
    channel: 'api',
    siteName: 'Ambiente Staging',
    target: 'GET /v1/subscriptions/sub_88412/shipments',
    httpStatus: 200,
    latencyMs: 74,
    ok: true,
    payloadPreview: REST_API_ENDPOINTS[3].responseExample,
  },
]
