import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { z } from 'zod'
import { SettingRow, StatusBadge } from '@/components/subflow'
import { formatCurrencyCents } from '@/features/subscribers/data/mock-subscribers'
import { useCrmDataStore } from '@/stores/crm-data-store'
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const clubSchema = z.object({
  nome: z.string().min(2, 'Informe o nome do clube'),
  cnpj: z.string().min(14, 'CNPJ inválido'),
  cep: z.string().min(8, 'CEP inválido'),
  logradouro: z.string().min(2, 'Informe o logradouro'),
  numero: z.string().min(1, 'Informe o número'),
  complemento: z.string().optional(),
  bairro: z.string().min(2, 'Informe o bairro'),
  cidade: z.string().min(2, 'Informe a cidade'),
  uf: z.string().length(2),
})

const inviteSchema = z.object({
  name: z.string().min(2, 'Informe o nome completo'),
  email: z.string().email('E-mail inválido'),
  role: z.enum(['Operacional', 'Financeiro', 'Gestor', 'Visualizador']),
})

interface TeamMember {
  name: string
  email: string
  role: 'Gestor' | 'Financeiro' | 'Operacional' | 'Visualizador'
  status: 'ativo' | 'pendente'
}

const INITIAL_TEAM: TeamMember[] = [
  {
    name: 'Victor Rubinec',
    email: 'victor@caferaiz.com.br',
    role: 'Gestor',
    status: 'ativo',
  },
  {
    name: 'Mariana Costa',
    email: 'financeiro@caferaiz.com.br',
    role: 'Financeiro',
    status: 'ativo',
  },
  {
    name: 'Lucas Almeida',
    email: 'ops@caferaiz.com.br',
    role: 'Operacional',
    status: 'pendente',
  },
]

interface BlockClubeProps {
  canEditClub: boolean
}

export function BlockClube({ canEditClub }: BlockClubeProps) {
  const plans = useCrmDataStore((s) => s.plans)
  const [editing, setEditing] = useState(false)
  const [team, setTeam] = useState<TeamMember[]>(INITIAL_TEAM)
  const [inviteOpen, setInviteOpen] = useState(false)

  const clubForm = useForm<z.infer<typeof clubSchema>>({
    resolver: zodResolver(clubSchema),
    defaultValues: {
      nome: 'Café Raiz Clube',
      cnpj: '42.198.410/0001-12',
      cep: '01310-100',
      logradouro: 'Av. Paulista',
      numero: '1578',
      complemento: 'Sala 402',
      bairro: 'Bela Vista',
      cidade: 'São Paulo',
      uf: 'SP',
    },
  })

  const inviteForm = useForm<z.infer<typeof inviteSchema>>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      name: '',
      email: '',
      role: 'Operacional',
    },
  })

  const onSaveClub = () => {
    setEditing(false)
    toast.success('Dados do clube e endereço salvos')
  }

  const onCancelClub = () => {
    clubForm.reset()
    setEditing(false)
  }

  const onInviteSubmit = (values: z.infer<typeof inviteSchema>) => {
    setTeam((prev) => [
      ...prev,
      {
        name: values.name,
        email: values.email,
        role: values.role,
        status: 'pendente',
      },
    ])
    inviteForm.reset()
    setInviteOpen(false)
    toast.success(`Convite enviado para ${values.email}`)
  }

  return (
    <div className='space-y-6'>
      {/* Dados do Clube */}
      <section id='sec-clube-dados' className='scroll-mt-20 space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h2 className='font-jakarta text-xs font-bold tracking-wider text-muted-foreground uppercase'>
            Dados
          </h2>
          <div className='flex items-center gap-2'>
            <Badge variant='neutral'>
              {canEditClub ? 'Permissão: Gestor' : 'Somente leitura'}
            </Badge>
            {!editing && (
              <Button
                type='button'
                variant='outline'
                size='sm'
                disabled={!canEditClub}
                onClick={() => setEditing(true)}
              >
                Editar
              </Button>
            )}
          </div>
        </div>

        <Form {...clubForm}>
          <form onSubmit={clubForm.handleSubmit(onSaveClub)} className='space-y-4'>
            <Card>
              <CardHeader>
                <CardTitle className='text-base'>Dados do Clube</CardTitle>
                <CardDescription>
                  Identidade cadastral liberada apenas para edição por Gestor.
                </CardDescription>
              </CardHeader>
              <CardContent className='grid gap-4 sm:grid-cols-2'>
                <FormField
                  control={clubForm.control}
                  name='nome'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome do clube</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          disabled={!editing}
                          autoComplete='organization'
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={clubForm.control}
                  name='cnpj'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CNPJ</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          disabled={!editing}
                          inputMode='numeric'
                          className='font-mono'
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className='text-base'>Endereço de Envio</CardTitle>
                <CardDescription>
                  Local de origem usado para cálculo de frete e emissão de
                  etiquetas.
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                  <FormField
                    control={clubForm.control}
                    name='cep'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CEP</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            disabled={!editing}
                            autoComplete='postal-code'
                            inputMode='numeric'
                            className='font-mono'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={clubForm.control}
                    name='logradouro'
                    render={({ field }) => (
                      <FormItem className='sm:col-span-2'>
                        <FormLabel>Logradouro</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            disabled={!editing}
                            autoComplete='street-address'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={clubForm.control}
                    name='numero'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Número</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            disabled={!editing}
                            className='font-mono'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={clubForm.control}
                    name='complemento'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Complemento</FormLabel>
                        <FormControl>
                          <Input {...field} disabled={!editing} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={clubForm.control}
                    name='bairro'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bairro</FormLabel>
                        <FormControl>
                          <Input {...field} disabled={!editing} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={clubForm.control}
                    name='cidade'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cidade</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            disabled={!editing}
                            autoComplete='address-level2'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={clubForm.control}
                    name='uf'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>UF</FormLabel>
                        <Select
                          disabled={!editing}
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className='w-full'>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {['SP', 'RJ', 'MG', 'PR', 'RS', 'SC', 'BA'].map(
                              (uf) => (
                                <SelectItem key={uf} value={uf}>
                                  {uf}
                                </SelectItem>
                              )
                            )}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {editing && (
                  <div className='flex justify-end gap-2'>
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={onCancelClub}
                    >
                      Cancelar
                    </Button>
                    <Button type='submit' size='sm'>
                      Salvar alterações
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </form>
        </Form>
      </section>

      {/* Planos */}
      <section id='sec-clube-planos' className='scroll-mt-20 space-y-4'>
        <h2 className='font-jakarta text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          Planos
        </h2>
        <Card>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2'>
            <div>
              <CardTitle className='text-base'>Planos e Cobrança</CardTitle>
              <CardDescription>
                Níveis ativos, dia de corte geral e retentativa automática.
              </CardDescription>
            </div>
            <div className='flex items-center gap-2'>
              <Badge variant='brand' className='font-mono'>
                {plans.length} níveis
              </Badge>
              <Button asChild variant='outline' size='sm'>
                <Link to='/plans'>Gerenciar planos</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plano</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Ciclo</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {plans.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className='font-semibold'>{p.name}</TableCell>
                      <TableCell className='font-mono'>
                        {formatCurrencyCents(p.priceCents)}
                      </TableCell>
                      <TableCell>Mensal</TableCell>
                      <TableCell>
                        <StatusBadge status={p.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <SettingRow
              id='cfg-cutoff-lbl'
              title='Dia de corte geral'
              description='Fechamento mensal padrão para geração dos envios'
            >
              <Select
                defaultValue='20'
                onValueChange={() => toast.success('Dia de corte atualizado')}
              >
                <SelectTrigger
                  aria-labelledby='cfg-cutoff-lbl'
                  className='w-32'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='15'>Dia 15</SelectItem>
                  <SelectItem value='20'>Dia 20</SelectItem>
                  <SelectItem value='25'>Dia 25</SelectItem>
                  <SelectItem value='28'>Dia 28</SelectItem>
                </SelectContent>
              </Select>
            </SettingRow>

            <SettingRow
              id='cfg-dunning-lbl'
              title='Retentativa automática'
              description='Tentativas automáticas em 1, 3 e 7 dias após a falha, com envio de Pix'
            >
              <Switch
                defaultChecked
                aria-labelledby='cfg-dunning-lbl'
                onCheckedChange={() => toast.success('Regra atualizada')}
              />
            </SettingRow>
          </CardContent>
        </Card>
      </section>

      {/* Equipe */}
      <section id='sec-clube-equipe' className='scroll-mt-20 space-y-4'>
        <h2 className='font-jakarta text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          Equipe
        </h2>
        <Card>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2'>
            <div>
              <CardTitle className='text-base'>Equipe</CardTitle>
              <CardDescription>
                Membros com acesso ao portal do clube.
              </CardDescription>
            </div>
            <Button size='sm' onClick={() => setInviteOpen(true)}>
              Convidar
            </Button>
          </CardHeader>
          <CardContent>
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Papel</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {team.map((m) => (
                    <TableRow key={m.email}>
                      <TableCell>
                        <div className='font-semibold'>{m.name}</div>
                        <div className='text-xs text-muted-foreground'>
                          {m.email}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={m.role === 'Gestor' ? 'brand' : 'neutral'}
                        >
                          {m.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={m.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </section>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Convidar membro</DialogTitle>
            <DialogDescription>
              Defina o acesso do novo integrante da equipe.
            </DialogDescription>
          </DialogHeader>
          <Form {...inviteForm}>
            <form
              onSubmit={inviteForm.handleSubmit(onInviteSubmit)}
              className='space-y-4'
            >
              <FormField
                control={inviteForm.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome completo</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='Ex.: Ana Paula Silva'
                        autoComplete='name'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={inviteForm.control}
                name='email'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type='email'
                        placeholder='ana@caferaiz.com.br'
                        autoComplete='email'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={inviteForm.control}
                name='role'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Papel</FormLabel>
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
                        <SelectItem value='Operacional'>
                          Operacional (entregas e estoque)
                        </SelectItem>
                        <SelectItem value='Financeiro'>
                          Financeiro (extratos e repasses)
                        </SelectItem>
                        <SelectItem value='Gestor'>
                          Gestor (acesso completo)
                        </SelectItem>
                        <SelectItem value='Visualizador'>
                          Visualizador (somente leitura)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() => setInviteOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type='submit' size='sm'>
                  Enviar convite
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
