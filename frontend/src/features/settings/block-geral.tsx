import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { useTheme } from '@/context/theme-provider'
import {
  type DensityMode,
  usePreferencesStore,
} from '@/stores/preferences-store'
import {
  SegmentedControl,
  SettingRow,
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

const visualSchema = z.object({
  idioma: z.string().min(1),
  fuso: z.string().min(1),
  formatoData: z.string().min(1),
  moeda: z.string().min(1),
})

type ThemeOpt = 'light' | 'dark' | 'system'

const THEME_OPTIONS: readonly SegmentedOption<ThemeOpt>[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
  { value: 'system', label: 'Sistema' },
]

const DENSITY_OPTIONS: readonly SegmentedOption<DensityMode>[] = [
  { value: 'comfortable', label: 'Confortável' },
  { value: 'compact', label: 'Compacta' },
]

const NOTIFICATION_GROUPS = [
  {
    title: 'Estoque',
    desc: 'Alertas de insumos e bloqueios de produção.',
    items: [
      {
        id: 'notif-stock-out',
        title: 'Falta de insumo',
        desc: 'Quando um pedido for bloqueado por saldo zerado',
        defaultChecked: true,
      },
      {
        id: 'notif-stock-low',
        title: 'Estoque baixo preventivo',
        desc: 'Quando um item atingir o limite mínimo configurado',
        defaultChecked: true,
      },
    ],
  },
  {
    title: 'Entregas',
    desc: 'Movimentação logística, etiquetas e rastreio.',
    items: [
      {
        id: 'notif-label-err',
        title: 'Erro na geração de etiqueta',
        desc: 'Falha de saldo ou CEP inválido ao emitir lote',
        defaultChecked: true,
      },
      {
        id: 'notif-deliv-delay',
        title: 'Atraso na entrega',
        desc: 'Pacotes em trânsito acima do prazo estimado',
        defaultChecked: true,
      },
      {
        id: 'notif-deliv-done',
        title: 'Pedido entregue',
        desc: 'Confirmação de recebimento pelo assinante',
        defaultChecked: false,
      },
    ],
  },
  {
    title: 'Novos pedidos & Perdas',
    desc: 'Entradas, upgrades, falhas de pagamento e cancelamentos.',
    items: [
      {
        id: 'notif-new-sub',
        title: 'Nova assinatura aprovada',
        desc: 'Notificação a cada novo assinante confirmado',
        defaultChecked: true,
      },
      {
        id: 'notif-charge-fail',
        title: 'Falha de cobrança',
        desc: 'Faturas que entraram em retentativa automática',
        defaultChecked: true,
      },
      {
        id: 'notif-cancel',
        title: 'Cancelamento de assinatura',
        desc: 'Aviso imediato com motivo informado pelo cliente',
        defaultChecked: true,
      },
    ],
  },
] as const

export function BlockGeral() {
  const { theme, setTheme } = useTheme()
  const density = usePreferencesStore((s) => s.density)
  const setDensity = usePreferencesStore((s) => s.setDensity)
  const overviewWidgets = usePreferencesStore((s) => s.overviewWidgets)
  const toggleWidget = usePreferencesStore((s) => s.toggleWidget)
  const moveWidget = usePreferencesStore((s) => s.moveWidget)
  const resetWidgets = usePreferencesStore((s) => s.resetWidgets)

  const form = useForm<z.infer<typeof visualSchema>>({
    resolver: zodResolver(visualSchema),
    defaultValues: {
      idioma: 'pt-BR',
      fuso: 'America/Sao_Paulo',
      formatoData: 'dd/mm/aaaa',
      moeda: 'BRL',
    },
  })

  return (
    <div className='space-y-6'>
      {/* Visualização */}
      <section
        id='sec-geral-visualizacao'
        className='scroll-mt-20 space-y-4'
      >
        <h2 className='font-jakarta text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          Visualização
        </h2>

        <Card>
          <CardHeader>
            <CardTitle className='text-base'>Visualização Geral</CardTitle>
            <CardDescription>
              Idioma, fuso horário, formato de data e moeda do sistema.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(() =>
                  toast.success('Visualização geral salva')
                )}
                className='space-y-4'
              >
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                  <FormField
                    control={form.control}
                    name='idioma'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Idioma</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className='w-full'>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='pt-BR'>
                              Português (Brasil)
                            </SelectItem>
                            <SelectItem value='en'>English</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='fuso'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fuso horário</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className='w-full'>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='America/Sao_Paulo'>
                              América/São Paulo (UTC-3)
                            </SelectItem>
                            <SelectItem value='America/Manaus'>
                              América/Manaus (UTC-4)
                            </SelectItem>
                            <SelectItem value='UTC'>UTC</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='formatoData'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Formato de data</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className='w-full'>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='dd/mm/aaaa'>dd/mm/aaaa</SelectItem>
                            <SelectItem value='mm/dd/aaaa'>mm/dd/aaaa</SelectItem>
                            <SelectItem value='aaaa-mm-dd'>aaaa-mm-dd</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='moeda'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Moeda</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className='w-full'>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='BRL'>Real (R$)</SelectItem>
                            <SelectItem value='USD'>Dólar (US$)</SelectItem>
                            <SelectItem value='EUR'>Euro (€)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className='flex justify-end border-t border-border pt-4'>
                  <Button type='submit' size='sm'>
                    Salvar
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className='text-base'>Tema e Densidade</CardTitle>
            <CardDescription>
              Aplicado imediatamente em todas as telas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SettingRow
              id='cfg-theme-lbl'
              title='Tema'
              description='Alterna entre fundo claro, escuro ou preferência do sistema'
            >
              <SegmentedControl
                ariaLabel='Tema da interface'
                options={THEME_OPTIONS}
                value={theme}
                onValueChange={(v) => setTheme(v)}
              />
            </SettingRow>
            <SettingRow
              id='cfg-density-lbl'
              title='Densidade'
              description='Espaçamento dos cartões e grades'
            >
              <SegmentedControl
                ariaLabel='Densidade da interface'
                options={DENSITY_OPTIONS}
                value={density}
                onValueChange={(v) => setDensity(v)}
              />
            </SettingRow>
          </CardContent>
        </Card>
      </section>

      {/* Painel */}
      <section id='sec-geral-painel' className='scroll-mt-20 space-y-4'>
        <h2 className='font-jakarta text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          Painel
        </h2>
        <Card>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-3'>
            <div>
              <CardTitle className='text-base'>
                Módulos da Visão Geral
              </CardTitle>
              <CardDescription>
                Ligue, desligue ou reordene os módulos opcionais exibidos na
                tela inicial.
              </CardDescription>
            </div>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => {
                resetWidgets()
                toast.success('Padrão restaurado')
              }}
            >
              Restaurar padrão
            </Button>
          </CardHeader>
          <CardContent>
            <SettingRow
              id='w-req-kpi'
              title='KPIs Essenciais'
              description='Assinantes, ganho líquido, entregas e retenção'
            >
              <Badge variant='neutral'>Obrigatório</Badge>
              <Switch checked disabled aria-labelledby='w-req-kpi' />
            </SettingRow>
            <SettingRow
              id='w-req-chart'
              title='Evolução & Entregas'
              description='Gráfico principal e funil logístico do ciclo'
            >
              <Badge variant='neutral'>Obrigatório</Badge>
              <Switch checked disabled aria-labelledby='w-req-chart' />
            </SettingRow>

            <div className='mt-2 border-t border-border pt-2'>
              {overviewWidgets.map((w, idx) => (
                <SettingRow
                  key={w.id}
                  id={`w-opt-${w.id}`}
                  title={w.title}
                  description={w.desc}
                >
                  <div className='flex items-center gap-1'>
                    <Button
                      type='button'
                      variant='outline'
                      size='icon'
                      className='size-7 pointer-coarse:size-9'
                      disabled={idx === 0}
                      aria-label={`Subir ${w.title}`}
                      onClick={() => {
                        moveWidget(idx, -1)
                        toast.success('Ordem atualizada')
                      }}
                    >
                      <ArrowUp aria-hidden='true' className='size-3.5' />
                    </Button>
                    <Button
                      type='button'
                      variant='outline'
                      size='icon'
                      className='size-7 pointer-coarse:size-9'
                      disabled={idx === overviewWidgets.length - 1}
                      aria-label={`Descer ${w.title}`}
                      onClick={() => {
                        moveWidget(idx, 1)
                        toast.success('Ordem atualizada')
                      }}
                    >
                      <ArrowDown aria-hidden='true' className='size-3.5' />
                    </Button>
                  </div>
                  <Switch
                    checked={w.enabled}
                    aria-labelledby={`w-opt-${w.id}`}
                    onCheckedChange={(checked) => {
                      toggleWidget(w.id, checked)
                      toast.success('Visão Geral atualizada')
                    }}
                  />
                </SettingRow>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Notificações */}
      <section
        id='sec-geral-notificacoes'
        className='scroll-mt-20 space-y-4'
      >
        <h2 className='font-jakarta text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          Notificações
        </h2>
        {NOTIFICATION_GROUPS.map((group) => (
          <Card key={group.title}>
            <CardHeader>
              <CardTitle className='text-base'>{group.title}</CardTitle>
              <CardDescription>{group.desc}</CardDescription>
            </CardHeader>
            <CardContent>
              {group.items.map((item) => (
                <SettingRow
                  key={item.id}
                  id={item.id}
                  title={item.title}
                  description={item.desc}
                >
                  <Switch
                    defaultChecked={item.defaultChecked}
                    aria-labelledby={item.id}
                    onCheckedChange={() =>
                      toast.success(`Alerta "${item.title}" atualizado`)
                    }
                  />
                </SettingRow>
              ))}
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  )
}
