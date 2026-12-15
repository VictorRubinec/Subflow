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
import { API_KEY_SCOPES } from '../data/mock-integrations'

interface ApiKeyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ApiKeyModal({ open, onOpenChange }: ApiKeyModalProps) {
  const addApiKey = useCrmDataStore((s) => s.addApiKey)

  const [name, setName] = useState('')
  const [env, setEnv] = useState<'live' | 'test'>('live')
  const [exp, setExp] = useState('Sem expiração')
  const [scopes, setScopes] = useState<string[]>([
    'Comprar',
    'Frete',
    'Status',
  ])

  const toggleScope = (scope: string, checked: boolean) => {
    setScopes((prev) =>
      checked
        ? prev.includes(scope)
          ? prev
          : [...prev, scope]
        : prev.filter((s) => s !== scope)
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || scopes.length === 0) return

    addApiKey({
      name: name.trim(),
      env,
      exp,
      scopes,
    })
    setName('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex flex-col gap-0 overflow-hidden p-0 sm:max-w-md'>
        <form onSubmit={handleSubmit} className='flex flex-col'>
          <DialogHeader className='border-b border-border px-5 pt-5 pb-4'>
            <DialogTitle className='font-jakarta text-base font-bold'>
              Nova chave de API
            </DialogTitle>
            <DialogDescription className='text-xs'>
              Configure ambiente, validade e permissões da credencial para
              autenticação na REST API v1.
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4 p-5 text-xs'>
            <div className='space-y-1.5'>
              <Label htmlFor='key-name' className='text-xs'>
                Identificação
              </Label>
              <Input
                id='key-name'
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='Ex.: Checkout Site Principal'
                className='h-8 text-xs'
              />
            </div>

            <div className='grid gap-3 sm:grid-cols-2'>
              <div className='space-y-1.5'>
                <Label htmlFor='key-env' className='text-xs'>
                  Ambiente
                </Label>
                <Select
                  value={env}
                  onValueChange={(v) => setEnv(v as 'live' | 'test')}
                >
                  <SelectTrigger id='key-env' className='h-8 w-full text-xs'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='live'>Produção (sf_live_)</SelectItem>
                    <SelectItem value='test'>
                      Homologação (sf_test_)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='key-exp' className='text-xs'>
                  Expiração
                </Label>
                <Select value={exp} onValueChange={setExp}>
                  <SelectTrigger id='key-exp' className='h-8 w-full text-xs'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='Sem expiração'>Sem expiração</SelectItem>
                    <SelectItem value='90 dias'>90 dias</SelectItem>
                    <SelectItem value='1 ano'>1 ano</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='space-y-2'>
              <div className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                Permissões de endpoint
              </div>
              <div className='grid grid-cols-2 gap-2'>
                {API_KEY_SCOPES.map((scope) => (
                  <label
                    key={scope}
                    className='flex cursor-pointer items-center gap-2 rounded-md border border-border bg-muted/30 px-3 py-2 font-medium'
                  >
                    <Checkbox
                      checked={scopes.includes(scope)}
                      onCheckedChange={(v) => toggleScope(scope, v === true)}
                    />
                    <span>{scope}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className='border-t border-border bg-muted/20 px-5 py-3.5 sm:flex-row sm:justify-end'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type='submit' size='sm' disabled={scopes.length === 0}>
              Gerar chave
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
