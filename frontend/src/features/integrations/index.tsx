import { useMemo, useState } from 'react'
import {
  Code2,
  Copy,
  Globe,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings2,
  Trash2,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  KpiCard,
  PageHeader,
  SegmentedControl,
  SettingRow,
  StatusBadge,
  type SegmentedOption,
} from '@/components/subflow'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useCrmDataStore } from '@/stores/crm-data-store'
import { ApiKeyModal } from './components/api-key-modal'
import {
  ContractExampleModal,
  type ContractExampleData,
} from './components/contract-example-modal'
import { SiteFormModal } from './components/site-form-modal'
import {
  REST_API_ENDPOINTS,
  SITE_ENV_LABELS,
  SITE_MODULE_LABELS,
  WEBHOOK_EVENTS_CATALOG,
  type ConnectedSite,
  type SiteEnvironment,
} from './data/mock-integrations'

type EnvFilter = 'todos' | SiteEnvironment
type LogFilter = 'todos' | 'api' | 'webhook' | 'falhas'

export function Integrations() {
  const connectedSites = useCrmDataStore((s) => s.connectedSites)
  const apiKeys = useCrmDataStore((s) => s.apiKeys)
  const allowedOrigins = useCrmDataStore((s) => s.allowedOrigins)
  const webhookSecretSuffix = useCrmDataStore((s) => s.webhookSecretSuffix)
  const integrationLogs = useCrmDataStore((s) => s.integrationLogs)

  const revokeApiKey = useCrmDataStore((s) => s.revokeApiKey)
  const addAllowedOrigin = useCrmDataStore((s) => s.addAllowedOrigin)
  const removeAllowedOrigin = useCrmDataStore((s) => s.removeAllowedOrigin)
  const rotateWebhookSecret = useCrmDataStore((s) => s.rotateWebhookSecret)
  const triggerWebhookTest = useCrmDataStore((s) => s.triggerWebhookTest)
  const retryIntegrationLog = useCrmDataStore((s) => s.retryIntegrationLog)

  // Camada 1 state
  const [envFilter, setEnvFilter] = useState<EnvFilter>('todos')
  const [siteSearch, setSiteSearch] = useState('')
  const [siteModalOpen, setSiteModalOpen] = useState(false)
  const [editingSite, setEditingSite] = useState<ConnectedSite | null>(null)

  // Camada 2 state
  const [keyModalOpen, setKeyModalOpen] = useState(false)
  const [originUrl, setOriginUrl] = useState('')
  const [originEnv, setOriginEnv] = useState<'Produção' | 'Homologação'>(
    'Produção'
  )
  const [originScope, setOriginScope] = useState('API Completa')
  const [exampleData, setExampleData] = useState<ContractExampleData | null>(
    null
  )

  // Camada 3 state
  const [logFilter, setLogFilter] = useState<LogFilter>('todos')
  const [logSearch, setLogSearch] = useState('')

  const activeSitesCount = useMemo(
    () => connectedSites.filter((s) => s.status === 'conectado').length,
    [connectedSites]
  )

  const failedLogsCount = useMemo(
    () => integrationLogs.filter((l) => !l.ok).length,
    [integrationLogs]
  )

  const envOptions: readonly SegmentedOption<EnvFilter>[] = [
    { value: 'todos', label: `Todos (${connectedSites.length})` },
    { value: 'producao', label: 'Produção' },
    { value: 'homologacao', label: 'Homologação' },
  ]

  const logOptions: readonly SegmentedOption<LogFilter>[] = [
    { value: 'todos', label: `Todos (${integrationLogs.length})` },
    { value: 'api', label: 'REST API' },
    { value: 'webhook', label: 'Webhooks' },
    { value: 'falhas', label: `Falhas (${failedLogsCount})` },
  ]

  const filteredSites = useMemo(() => {
    const q = siteSearch.trim().toLowerCase()
    return connectedSites.filter((site) => {
      if (envFilter !== 'todos' && site.env !== envFilter) return false
      if (q) {
        const hay =
          `${site.name} ${site.originUrl} ${site.webhookUrl}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [connectedSites, envFilter, siteSearch])

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase()
    return integrationLogs.filter((log) => {
      if (logFilter === 'api' && log.channel !== 'api') return false
      if (logFilter === 'webhook' && log.channel !== 'webhook') return false
      if (logFilter === 'falhas' && log.ok) return false
      if (q) {
        const hay = `${log.siteName} ${log.target}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [integrationLogs, logFilter, logSearch])

  const copyText = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // ignore clipboard errors
    }
    toast.success(msg)
  }

  const handleAddOrigin = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = originUrl.trim()
    if (!trimmed.startsWith('https://')) {
      toast.error('Informe uma URL válida iniciando com https://')
      return
    }
    addAllowedOrigin({
      url: trimmed,
      env: originEnv,
      scope: originScope,
    })
    setOriginUrl('')
  }

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Integrações'
        description='Conecte sites externos ao SubFlow via REST API v1 e Webhooks, gerencie chaves, domínios e monitore entregas.'
        actions={
          <div className='flex flex-wrap items-center gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => setKeyModalOpen(true)}
            >
              <KeyRound className='size-3.5' aria-hidden='true' />
              Nova chave
            </Button>
            <Button
              type='button'
              size='sm'
              onClick={() => {
                setEditingSite(null)
                setSiteModalOpen(true)
              }}
            >
              <Plus className='size-3.5' aria-hidden='true' />
              Conectar site
            </Button>
          </div>
        }
      />

      {/* Faixa de Resumo */}
      <section
        aria-label='Resumo de integrações'
        className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'
      >
        <KpiCard
          label='Sites conectados'
          value={`${activeSitesCount} / ${connectedSites.length}`}
          delta='Multi-site ativo'
          deltaVariant='success'
          helper='Produção e homologação'
        />
        <KpiCard
          label='Chamadas REST API (24h)'
          value='1.842'
          delta='99,9% 2xx'
          deltaVariant='brand'
          helper='Compra, frete, status e reviews'
        />
        <KpiCard
          label='Webhooks (24h)'
          value='312'
          delta={
            failedLogsCount > 0
              ? `${failedLogsCount} falha(s) pendente(s)`
              : '100% entregues'
          }
          deltaVariant={failedLogsCount > 0 ? 'warning' : 'success'}
          helper='Assinados com HMAC-SHA256'
        />
        <KpiCard
          label='Credenciais & Origens'
          value={`${apiKeys.length} chaves`}
          delta={`${allowedOrigins.length} domínios`}
          deltaVariant='neutral'
          helper='CORS restrito a HTTPS'
        />
      </section>

      {/* =================================================================== */}
      {/* CAMADA 1: Sites Conectados                                          */}
      {/* =================================================================== */}
      <section aria-label='Sites conectados' className='space-y-3'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='font-jakarta text-sm font-bold'>
              1 · Sites Conectados
            </h2>
            <p className='text-xs text-muted-foreground'>
              Lojas e portais externos autorizados a consumir assinatura,
              rastreio, avaliações e reclamações.
            </p>
          </div>
        </div>

        <div className='flex flex-wrap items-center justify-between gap-2.5'>
          <div className='flex flex-wrap items-center gap-2.5'>
            <SegmentedControl
              ariaLabel='Filtrar sites por ambiente'
              options={envOptions}
              value={envFilter}
              onValueChange={setEnvFilter}
            />
            <div className='relative w-full sm:w-64'>
              <Search
                aria-hidden='true'
                className='pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground'
              />
              <Input
                value={siteSearch}
                onChange={(e) => setSiteSearch(e.target.value)}
                placeholder='Buscar site ou domínio...'
                aria-label='Buscar sites conectados'
                className='h-8 pl-8 text-xs'
              />
            </div>
          </div>

          {(envFilter !== 'todos' || siteSearch.trim() !== '') && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => {
                setEnvFilter('todos')
                setSiteSearch('')
              }}
            >
              <X className='size-3.5' aria-hidden='true' />
              Limpar filtros
            </Button>
          )}
        </div>

        <Card className='gap-0 py-0'>
          <CardContent className='p-0'>
            {filteredSites.length === 0 ? (
              <div className='flex flex-col items-center gap-2 px-4 py-10 text-center'>
                <p className='font-jakarta text-sm font-bold'>
                  Nenhum site encontrado
                </p>
                <p className='text-xs text-muted-foreground'>
                  Nenhum site corresponde aos filtros aplicados.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='px-4'>Site / Domínio</TableHead>
                    <TableHead>Ambiente</TableHead>
                    <TableHead>Chave vinculada</TableHead>
                    <TableHead>Módulos ativos</TableHead>
                    <TableHead>Webhook</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className='px-4 text-right'>Ação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSites.map((site) => (
                    <TableRow key={site.id}>
                      <TableCell className='px-4'>
                        <div className='font-medium text-foreground'>
                          {site.name}
                        </div>
                        <div className='font-mono text-[11px] text-muted-foreground'>
                          {site.originUrl}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            site.env === 'producao' ? 'brand' : 'neutral'
                          }
                        >
                          {SITE_ENV_LABELS[site.env]}
                        </Badge>
                      </TableCell>
                      <TableCell className='font-mono text-[11px] text-muted-foreground'>
                        {site.apiKeyMasked}
                      </TableCell>
                      <TableCell>
                        <div className='flex max-w-[260px] flex-wrap gap-1'>
                          {site.modules.map((mod) => (
                            <Badge key={mod} variant='neutral'>
                              {SITE_MODULE_LABELS[mod]}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        {site.webhookUrl ? (
                          <div>
                            <div
                              title={site.webhookUrl}
                              className='max-w-[180px] truncate font-mono text-[11px] text-foreground'
                            >
                              {site.webhookUrl}
                            </div>
                            <div className='text-[11px] text-muted-foreground'>
                              {site.webhookEvents.length} evento(s)
                            </div>
                          </div>
                        ) : (
                          <span className='text-xs text-muted-foreground'>
                            Somente REST API
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={site.status} />
                      </TableCell>
                      <TableCell className='px-4 text-right'>
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() => {
                            setEditingSite(site)
                            setSiteModalOpen(true)
                          }}
                        >
                          <Settings2 className='size-3.5' aria-hidden='true' />
                          Gerenciar
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </section>

      {/* =================================================================== */}
      {/* CAMADA 2: Chaves de API, Domínios (CORS) & Contratos REST/Webhooks  */}
      {/* =================================================================== */}
      <section aria-label='Chaves, domínios e contratos' className='space-y-4'>
        <div>
          <h2 className='font-jakarta text-sm font-bold'>
            2 · Chaves de API, Domínios &amp; Contratos
          </h2>
          <p className='text-xs text-muted-foreground'>
            Credenciais de acesso, origens HTTPS permitidas e endpoints
            disponíveis para os sites integrados.
          </p>
        </div>

        {/* Sub-bloco: Chaves + Domínios CORS */}
        <div className='grid gap-4 lg:grid-cols-2'>
          <Card className='flex flex-col gap-0 overflow-hidden py-0'>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4 pb-4!'>
              <div>
                <CardTitle className='text-sm'>Chaves de API</CardTitle>
                <CardDescription className='text-xs'>
                  Tokens de autenticação por ambiente e escopo.
                </CardDescription>
              </div>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => setKeyModalOpen(true)}
              >
                <Plus className='size-3.5' aria-hidden='true' />
                Gerar chave
              </Button>
            </CardHeader>
            <CardContent className='flex-1 p-0'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='px-4'>Identificação</TableHead>
                    <TableHead>Chave</TableHead>
                    <TableHead>Permissões</TableHead>
                    <TableHead className='px-4 text-right'>Ação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {apiKeys.map((k) => (
                    <TableRow key={k.id}>
                      <TableCell className='px-4'>
                        <div className='text-xs font-medium text-foreground'>
                          {k.name}
                        </div>
                        <div className='text-[11px] text-muted-foreground'>
                          {k.exp}
                        </div>
                      </TableCell>
                      <TableCell className='font-mono text-[11px] text-muted-foreground'>
                        {k.masked}
                      </TableCell>
                      <TableCell>
                        <div className='flex max-w-[180px] flex-wrap gap-1'>
                          {k.scopes.map((sc) => (
                            <Badge key={sc} variant='neutral'>
                              {sc}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className='px-4 text-right'>
                        <div className='inline-flex items-center gap-1'>
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon'
                            className='size-7'
                            aria-label={`Copiar chave ${k.name}`}
                            onClick={() =>
                              copyText(k.masked, 'Identificador copiado.')
                            }
                          >
                            <Copy className='size-3.5' aria-hidden='true' />
                          </Button>
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon'
                            className='size-7 text-danger-foreground hover:bg-danger-soft'
                            aria-label={`Revogar chave ${k.name}`}
                            onClick={() => revokeApiKey(k.id)}
                          >
                            <Trash2 className='size-3.5' aria-hidden='true' />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className='flex flex-col gap-0 overflow-hidden py-0'>
            <CardHeader className='border-b border-border px-5 py-4 pb-4!'>
              <CardTitle className='text-sm'>
                Domínios Autorizados (CORS) &amp; Webhook Secret
              </CardTitle>
              <CardDescription className='text-xs'>
                Restrinja quais domínios HTTPS podem chamar a API pública.
              </CardDescription>
            </CardHeader>
            <CardContent className='flex flex-1 flex-col justify-between gap-4 px-5 py-4 text-xs'>
              <div className='space-y-3'>
                <form
                  onSubmit={handleAddOrigin}
                  className='grid gap-2 sm:grid-cols-[1fr_120px_130px_auto]'
                >
                  <Input
                    type='url'
                    value={originUrl}
                    onChange={(e) => setOriginUrl(e.target.value)}
                    placeholder='https://loja.exemplo.com.br'
                    aria-label='Domínio HTTPS para autorizar'
                    className='h-8 font-mono text-xs'
                  />
                  <Select
                    value={originEnv}
                    onValueChange={(v) =>
                      setOriginEnv(v as 'Produção' | 'Homologação')
                    }
                  >
                    <SelectTrigger
                      aria-label='Ambiente do domínio'
                      className='h-8 w-full text-xs'
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='Produção'>Produção</SelectItem>
                      <SelectItem value='Homologação'>Homologação</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={originScope} onValueChange={setOriginScope}>
                    <SelectTrigger
                      aria-label='Escopo do domínio'
                      className='h-8 w-full text-xs'
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='API Completa'>API Completa</SelectItem>
                      <SelectItem value='Checkout e Frete'>
                        Checkout e Frete
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <Button type='submit' variant='outline' size='sm'>
                    Autorizar
                  </Button>
                </form>

                <div className='divide-y divide-border/60 rounded-lg border border-border/70'>
                  {allowedOrigins.map((orig) => (
                    <div
                      key={orig.id}
                      className='flex flex-wrap items-center justify-between gap-2 px-3 py-2'
                    >
                      <div className='flex min-w-0 items-center gap-2'>
                        <Globe
                          aria-hidden='true'
                          className='size-3.5 shrink-0 text-muted-foreground'
                        />
                        <span className='truncate font-mono font-medium text-foreground'>
                          {orig.url}
                        </span>
                        <Badge
                          variant={
                            orig.env === 'Produção' ? 'brand' : 'neutral'
                          }
                        >
                          {orig.env}
                        </Badge>
                      </div>
                      <div className='flex items-center gap-2'>
                        <span className='text-[11px] text-muted-foreground'>
                          {orig.scope}
                        </span>
                        <Button
                          type='button'
                          variant='ghost'
                          size='icon'
                          className='size-7 text-danger-foreground hover:bg-danger-soft'
                          aria-label={`Remover domínio ${orig.url}`}
                          onClick={() => removeAllowedOrigin(orig.id)}
                        >
                          <Trash2 className='size-3.5' aria-hidden='true' />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className='border-t border-border pt-2'>
                <SettingRow
                  id='int-whsec'
                  title='Segredo de assinatura (HMAC-SHA256)'
                  description={`whsec_••••••••${webhookSecretSuffix}`}
                >
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={rotateWebhookSecret}
                  >
                    Rotacionar
                  </Button>
                </SettingRow>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sub-bloco: Contratos REST API v1 + Webhooks de Saída */}
        <div className='grid gap-4 lg:grid-cols-2'>
          <Card className='gap-0 overflow-hidden py-0'>
            <CardHeader className='border-b border-border px-5 py-4 pb-4!'>
              <CardTitle className='text-sm'>REST API v1 (Síncrona)</CardTitle>
              <CardDescription className='text-xs'>
                Endpoints consumidos pelo site externo para vitrine, compra,
                status, avaliações e reclamações.
              </CardDescription>
            </CardHeader>
            <CardContent className='divide-y divide-border/60 p-0 text-xs'>
              {REST_API_ENDPOINTS.map((ep) => (
                <div
                  key={ep.id}
                  className='flex items-center justify-between gap-3 px-5 py-3'
                >
                  <div className='min-w-0 space-y-0.5'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <Badge
                        variant={ep.method === 'GET' ? 'info' : 'brand'}
                        className='font-mono'
                      >
                        {ep.method}
                      </Badge>
                      <span className='font-mono font-semibold text-foreground'>
                        {ep.path}
                      </span>
                      <Badge variant='neutral' className='font-mono'>
                        {ep.auth}
                      </Badge>
                    </div>
                    <p className='text-[11px] text-muted-foreground'>
                      {ep.summary}
                    </p>
                  </div>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    className='shrink-0'
                    onClick={() =>
                      setExampleData({
                        title: `${ep.method} ${ep.path}`,
                        subtitle: `${ep.group} · Autenticação ${ep.auth}`,
                        requestCode: ep.curlExample,
                        responseCode: ep.responseExample,
                      })
                    }
                  >
                    <Code2 className='size-3.5' aria-hidden='true' />
                    Exemplo
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='gap-0 overflow-hidden py-0'>
            <CardHeader className='border-b border-border px-5 py-4 pb-4!'>
              <CardTitle className='text-sm'>
                Webhooks de Saída (Assíncronos)
              </CardTitle>
              <CardDescription className='text-xs'>
                Notificações enviadas do SubFlow para o endpoint do site
                conectado.
              </CardDescription>
            </CardHeader>
            <CardContent className='divide-y divide-border/60 p-0 text-xs'>
              {WEBHOOK_EVENTS_CATALOG.map((wh) => (
                <div
                  key={wh.event}
                  className='flex items-center justify-between gap-3 px-5 py-3'
                >
                  <div className='min-w-0 space-y-0.5'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span className='font-mono font-semibold text-foreground'>
                        {wh.event}
                      </span>
                      <Badge variant='neutral'>{wh.group}</Badge>
                    </div>
                    <p className='text-[11px] text-muted-foreground'>
                      {wh.description}
                    </p>
                  </div>
                  <div className='flex shrink-0 items-center gap-1.5'>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={() =>
                        setExampleData({
                          title: wh.event,
                          subtitle: `Evento ${wh.group} · Assinatura HMAC-SHA256`,
                          responseCode: wh.samplePayload,
                        })
                      }
                    >
                      Payload
                    </Button>
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={() => triggerWebhookTest(wh.event)}
                    >
                      <Send className='size-3.5' aria-hidden='true' />
                      Testar
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* =================================================================== */}
      {/* CAMADA 3: Monitor de Chamadas API & Webhooks                        */}
      {/* =================================================================== */}
      <section aria-label='Monitor e logs' className='space-y-3'>
        <div>
          <h2 className='font-jakarta text-sm font-bold'>
            3 · Monitor &amp; Logs
          </h2>
          <p className='text-xs text-muted-foreground'>
            Histórico recente de chamadas à REST API v1 e entregas de webhook.
          </p>
        </div>

        <div className='flex flex-wrap items-center justify-between gap-2.5'>
          <div className='flex flex-wrap items-center gap-2.5'>
            <SegmentedControl
              ariaLabel='Filtrar logs por canal'
              options={logOptions}
              value={logFilter}
              onValueChange={setLogFilter}
            />
            <div className='relative w-full sm:w-64'>
              <Search
                aria-hidden='true'
                className='pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground'
              />
              <Input
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder='Buscar rota, evento ou site...'
                aria-label='Buscar logs de integração'
                className='h-8 pl-8 text-xs'
              />
            </div>
          </div>

          {(logFilter !== 'todos' || logSearch.trim() !== '') && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => {
                setLogFilter('todos')
                setLogSearch('')
              }}
            >
              <X className='size-3.5' aria-hidden='true' />
              Limpar filtros
            </Button>
          )}
        </div>

        <Card className='gap-0 py-0'>
          <CardContent className='p-0'>
            {filteredLogs.length === 0 ? (
              <div className='flex flex-col items-center gap-2 px-4 py-10 text-center'>
                <p className='font-jakarta text-sm font-bold'>
                  Nenhum registro encontrado
                </p>
                <p className='text-xs text-muted-foreground'>
                  Nenhum log corresponde aos filtros aplicados.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='px-4'>Data / Hora</TableHead>
                    <TableHead>Canal</TableHead>
                    <TableHead>Site / Origem</TableHead>
                    <TableHead>Rota / Evento</TableHead>
                    <TableHead>Resposta</TableHead>
                    <TableHead className='text-right'>Latência</TableHead>
                    <TableHead className='px-4 text-right'>Ação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className='px-4 font-mono text-[11px] text-muted-foreground'>
                        {log.dateTime}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={log.channel === 'api' ? 'info' : 'brand'}
                        >
                          {log.channel === 'api' ? 'REST API' : 'Webhook'}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-xs font-medium text-foreground'>
                        {log.siteName}
                      </TableCell>
                      <TableCell className='font-mono text-[11px] text-foreground'>
                        {log.target}
                      </TableCell>
                      <TableCell>
                        <Badge variant={log.ok ? 'success' : 'danger'}>
                          HTTP {log.httpStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-right font-mono text-[11px] text-muted-foreground tabular-nums'>
                        {log.latencyMs} ms
                      </TableCell>
                      <TableCell className='px-4 text-right'>
                        <div className='inline-flex items-center gap-1.5'>
                          {!log.ok && (
                            <Button
                              type='button'
                              variant='outline'
                              size='sm'
                              onClick={() => retryIntegrationLog(log.id)}
                              className='border-warning-border bg-warning-soft text-warning-foreground hover:bg-warning-soft/80 hover:text-warning-foreground'
                            >
                              <RefreshCw
                                className='size-3.5'
                                aria-hidden='true'
                              />
                              Reenviar
                            </Button>
                          )}
                          <Button
                            type='button'
                            variant='outline'
                            size='sm'
                            onClick={() =>
                              setExampleData({
                                title: log.target,
                                subtitle: `${log.siteName} · ${log.dateTime} · HTTP ${log.httpStatus}`,
                                responseCode: log.payloadPreview,
                              })
                            }
                          >
                            Payload
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </section>

      <SiteFormModal
        key={editingSite?.id ?? (siteModalOpen ? 'new-site' : 'closed')}
        open={siteModalOpen}
        site={editingSite}
        onOpenChange={setSiteModalOpen}
      />

      <ApiKeyModal open={keyModalOpen} onOpenChange={setKeyModalOpen} />

      <ContractExampleModal
        example={exampleData}
        onClose={() => setExampleData(null)}
      />
    </div>
  )
}
