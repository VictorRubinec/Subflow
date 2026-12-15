import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
import { useCrmDataStore } from '@/stores/crm-data-store'
import {
  SITE_MODULE_LABELS,
  WEBHOOK_EVENTS_CATALOG,
  type ConnectedSite,
  type SiteEnvironment,
  type SiteModuleKey,
} from '../data/mock-integrations'

interface SiteFormModalProps {
  open: boolean
  site: ConnectedSite | null
  onOpenChange: (open: boolean) => void
}

const MODULE_KEYS: readonly SiteModuleKey[] = [
  'checkout',
  'status_rastreio',
  'avaliacoes',
  'reclamacoes',
]

export function SiteFormModal({
  open,
  site,
  onOpenChange,
}: SiteFormModalProps) {
  const apiKeys = useCrmDataStore((s) => s.apiKeys)
  const addConnectedSite = useCrmDataStore((s) => s.addConnectedSite)
  const updateConnectedSite = useCrmDataStore((s) => s.updateConnectedSite)
  const toggleSiteStatus = useCrmDataStore((s) => s.toggleSiteStatus)

  const [name, setName] = useState(site?.name ?? '')
  const [originUrl, setOriginUrl] = useState(site?.originUrl ?? '')
  const [env, setEnv] = useState<SiteEnvironment>(site?.env ?? 'producao')
  const [apiKeyMasked, setApiKeyMasked] = useState(
    site?.apiKeyMasked ?? apiKeys[0]?.masked ?? 'sf_live_••••94a2'
  )
  const [modules, setModules] = useState<SiteModuleKey[]>(
    site?.modules ?? ['checkout', 'status_rastreio']
  )
  const [webhookUrl, setWebhookUrl] = useState(site?.webhookUrl ?? '')
  const [webhookEvents, setWebhookEvents] = useState<string[]>(
    site?.webhookEvents ?? ['subscription.created', 'invoice.paid']
  )

  const toggleModule = (mod: SiteModuleKey, checked: boolean) => {
    setModules((prev) =>
      checked
        ? prev.includes(mod)
          ? prev
          : [...prev, mod]
        : prev.filter((m) => m !== mod)
    )
  }

  const toggleWebhookEvent = (ev: string, checked: boolean) => {
    setWebhookEvents((prev) =>
      checked
        ? prev.includes(ev)
          ? prev
          : [...prev, ev]
        : prev.filter((e) => e !== ev)
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !originUrl.trim()) return

    const payload = {
      name: name.trim(),
      originUrl: originUrl.trim(),
      env,
      apiKeyMasked,
      modules,
      webhookUrl: webhookUrl.trim(),
      webhookEvents,
    }

    if (site) {
      updateConnectedSite(site.id, payload)
    } else {
      addConnectedSite(payload)
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[88vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl'>
        <form onSubmit={handleSubmit} className='flex min-h-0 flex-1 flex-col'>
          <DialogHeader className='border-b border-border px-5 pt-5 pb-4'>
            <DialogTitle className='font-jakarta text-base font-bold'>
              {site ? `Gerenciar site · ${site.name}` : 'Conectar novo site'}
            </DialogTitle>
            <DialogDescription className='text-xs'>
              Configure o domínio de origem, a chave de API vinculada, os
              módulos habilitados e o endpoint de webhook.
            </DialogDescription>
          </DialogHeader>

          <div className='flex-1 space-y-4 overflow-y-auto p-5 text-xs'>
            <div className='grid gap-3 sm:grid-cols-2'>
              <div className='space-y-1.5'>
                <Label htmlFor='site-name' className='text-xs'>
                  Nome do site / loja
                </Label>
                <Input
                  id='site-name'
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder='Ex.: Loja Parceira Sul'
                  className='h-8 text-xs'
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='site-origin' className='text-xs'>
                  Domínio HTTPS (Origem)
                </Label>
                <Input
                  id='site-origin'
                  type='url'
                  required
                  value={originUrl}
                  onChange={(e) => setOriginUrl(e.target.value)}
                  placeholder='https://loja.exemplo.com.br'
                  className='h-8 font-mono text-xs'
                />
              </div>
            </div>

            <div className='grid gap-3 sm:grid-cols-2'>
              <div className='space-y-1.5'>
                <Label htmlFor='site-env' className='text-xs'>
                  Ambiente
                </Label>
                <Select
                  value={env}
                  onValueChange={(v) => setEnv(v as SiteEnvironment)}
                >
                  <SelectTrigger id='site-env' className='h-8 w-full text-xs'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='producao'>Produção</SelectItem>
                    <SelectItem value='homologacao'>Homologação</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='site-key' className='text-xs'>
                  Chave de API vinculada
                </Label>
                <Select value={apiKeyMasked} onValueChange={setApiKeyMasked}>
                  <SelectTrigger
                    id='site-key'
                    className='h-8 w-full font-mono text-xs'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {apiKeys.map((k) => (
                      <SelectItem key={k.id} value={k.masked}>
                        {k.masked} ({k.name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='space-y-2'>
              <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                Módulos da REST API habilitados
              </div>
              <div className='grid grid-cols-2 gap-2'>
                {MODULE_KEYS.map((mod) => {
                  const checked = modules.includes(mod)
                  return (
                    <label
                      key={mod}
                      className='flex cursor-pointer items-center gap-2 rounded-md border border-border bg-muted/30 px-3 py-2 font-medium text-foreground'
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) => toggleModule(mod, v === true)}
                      />
                      <span>{SITE_MODULE_LABELS[mod]}</span>
                    </label>
                  )
                })}
              </div>
            </div>

            <div className='space-y-2 border-t border-border pt-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='site-webhook' className='text-xs'>
                  URL de Webhook de saída (opcional)
                </Label>
                <Input
                  id='site-webhook'
                  type='url'
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder='https://api.exemplo.com.br/webhooks/subflow'
                  className='h-8 font-mono text-xs'
                />
              </div>

              <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                Eventos enviados para este site
              </div>
              <div className='grid gap-1.5 sm:grid-cols-2'>
                {WEBHOOK_EVENTS_CATALOG.map((ev) => {
                  const checked = webhookEvents.includes(ev.event)
                  return (
                    <label
                      key={ev.event}
                      className='flex cursor-pointer items-center gap-2 rounded border border-border/70 px-2.5 py-1.5 font-mono text-[11px]'
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) =>
                          toggleWebhookEvent(ev.event, v === true)
                        }
                      />
                      <span className='truncate'>{ev.event}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          </div>

          <DialogFooter className='border-t border-border bg-muted/20 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              {site && (
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  onClick={() => {
                    toggleSiteStatus(site.id)
                    onOpenChange(false)
                  }}
                >
                  {site.status === 'conectado'
                    ? 'Pausar conexão'
                    : 'Reativar conexão'}
                </Button>
              )}
            </div>
            <div className='flex items-center gap-2'>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button type='submit' size='sm'>
                {site ? 'Salvar alterações' : 'Conectar site'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
