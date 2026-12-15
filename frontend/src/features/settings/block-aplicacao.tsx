import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { toast } from 'sonner'
import { SettingRow } from '@/components/subflow'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { useCrmDataStore } from '@/stores/crm-data-store'

export function BlockAplicacao() {
  const apiKeysCount = useCrmDataStore((s) => s.apiKeys.length)
  const originsCount = useCrmDataStore((s) => s.allowedOrigins.length)
  const sitesCount = useCrmDataStore((s) => s.connectedSites.length)

  return (
    <div className='space-y-6'>
      {/* Chaves & API (centralizado em /integrations) */}
      <section id='sec-app-chaves' className='scroll-mt-20 space-y-4'>
        <h2 className='font-jakarta text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          Chaves &amp; API
        </h2>

        <Card>
          <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3'>
            <div>
              <CardTitle className='text-base'>
                Chaves, Domínios e Webhooks
              </CardTitle>
              <CardDescription>
                O gerenciamento de chaves de acesso, origens HTTPS (CORS),
                contratos REST e webhooks fica centralizado no módulo de
                Integrações.
              </CardDescription>
            </div>
            <Button asChild size='sm'>
              <Link to='/integrations'>
                Abrir Integrações
                <ArrowUpRight className='size-3.5' aria-hidden='true' />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className='grid gap-3 text-xs sm:grid-cols-3'>
            <div className='rounded-md border border-border bg-muted/25 px-3.5 py-2.5'>
              <div className='text-muted-foreground'>Sites conectados</div>
              <div className='font-mono text-base font-bold tabular-nums'>
                {sitesCount}
              </div>
            </div>
            <div className='rounded-md border border-border bg-muted/25 px-3.5 py-2.5'>
              <div className='text-muted-foreground'>Chaves de API</div>
              <div className='font-mono text-base font-bold tabular-nums'>
                {apiKeysCount}
              </div>
            </div>
            <div className='rounded-md border border-border bg-muted/25 px-3.5 py-2.5'>
              <div className='text-muted-foreground'>Domínios autorizados</div>
              <div className='font-mono text-base font-bold tabular-nums'>
                {originsCount}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* LGPD */}
      <section id='sec-app-lgpd' className='scroll-mt-20 space-y-4'>
        <h2 className='font-jakarta text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          LGPD
        </h2>
        <Card>
          <CardHeader>
            <CardTitle className='text-base'>Privacidade e LGPD</CardTitle>
            <CardDescription>
              Proteção de dados dos assinantes e solicitações de titular.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SettingRow
              id='cfg-lgpd-mask'
              title='Mascarar CPF e endereço'
              description='Exibe apenas nome abreviado e Cidade/UF para o parceiro'
            >
              <Switch checked disabled aria-labelledby='cfg-lgpd-mask' />
            </SettingRow>
            <SettingRow
              id='cfg-lgpd-anon'
              title='Solicitações de anonimização'
              description='Nenhuma solicitação pendente no ciclo atual'
            >
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => toast.info('Nenhuma pendência encontrada')}
              >
                Verificar
              </Button>
            </SettingRow>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
