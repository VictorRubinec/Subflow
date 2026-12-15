import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { z } from 'zod'
import { SettingRow, StatusBadge } from '@/components/subflow'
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
import { Input } from '@/components/ui/input'

const profileSchema = z.object({
  nome: z.string().min(2, 'Informe seu nome'),
  email: z.string().email('E-mail inválido'),
  cargo: z.string().min(2, 'Informe o cargo'),
})

interface BlockPerfilProps {
  cargo: string
  onCargoChange: (cargo: string) => void
}

export function BlockPerfil({ cargo, onCargoChange }: BlockPerfilProps) {
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      nome: 'Victor Rubinec',
      email: 'victor@caferaiz.com.br',
      cargo,
    },
  })

  return (
    <div className='space-y-6'>
      <section id='sec-perfil-dados' className='scroll-mt-20 space-y-4'>
        <h2 className='font-jakarta text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          Dados
        </h2>
        <Card>
          <CardHeader>
            <CardTitle className='text-base'>Perfil</CardTitle>
            <CardDescription>
              Dados pessoais exibidos no centro de usuário e registros.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit((values) => {
                  onCargoChange(values.cargo)
                  toast.success('Perfil atualizado')
                })}
                className='space-y-4'
              >
                <div className='grid gap-4 sm:grid-cols-3'>
                  <FormField
                    control={form.control}
                    name='nome'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome</FormLabel>
                        <FormControl>
                          <Input {...field} autoComplete='name' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='email'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>E-mail</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type='email'
                            autoComplete='email'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='cargo'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cargo</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            autoComplete='organization-title'
                            onChange={(e) => {
                              field.onChange(e)
                              onCargoChange(e.target.value)
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className='flex justify-end'>
                  <Button type='submit' size='sm'>
                    Salvar
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </section>

      <section id='sec-perfil-seguranca' className='scroll-mt-20 space-y-4'>
        <h2 className='font-jakarta text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          Segurança
        </h2>
        <Card>
          <CardHeader>
            <CardTitle className='text-base'>Segurança</CardTitle>
            <CardDescription>
              Senha de acesso e verificação em duas etapas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SettingRow
              id='cfg-mfa-lbl'
              title='Autenticação em 2 fatores (MFA)'
              description='Código TOTP no login e alterações sensíveis'
            >
              <StatusBadge status='ativo' />
            </SettingRow>
            <SettingRow
              id='cfg-pass-lbl'
              title='Alterar senha'
              description='Última troca há 42 dias'
            >
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => toast.success('Link de redefinição enviado')}
              >
                Atualizar senha
              </Button>
            </SettingRow>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
