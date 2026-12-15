import { useState } from 'react'
import { Landmark } from 'lucide-react'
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
import { Label } from '@/components/ui/label'
import { formatCurrencyCents } from '@/features/subscribers/data/mock-subscribers'
import { useCrmDataStore } from '@/stores/crm-data-store'

interface WithdrawModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function WithdrawModal({ open, onOpenChange }: WithdrawModalProps) {
  const availableBalanceCents = useCrmDataStore((s) => s.availableBalanceCents)
  const requestWithdrawal = useCrmDataStore((s) => s.requestWithdrawal)

  const [amountBrl, setAmountBrl] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setAmountBrl('')
      setError(null)
    }
    onOpenChange(next)
  }

  const handleFillMax = () => {
    setAmountBrl((availableBalanceCents / 100).toFixed(2).replace('.', ','))
    setError(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const normalized = amountBrl.replace(/\./g, '').replace(',', '.').trim()
    const parsed = Number(normalized)
    const cents = Math.round(parsed * 100)

    if (!normalized || Number.isNaN(parsed) || cents <= 0) {
      setError('Informe um valor válido maior que zero.')
      return
    }
    if (cents > availableBalanceCents) {
      setError('O valor informado excede o saldo disponível em conta.')
      return
    }

    requestWithdrawal(cents)
    handleOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='flex flex-col gap-0 overflow-hidden p-0 sm:max-w-md'>
        <form onSubmit={handleSubmit} className='flex flex-col'>
          <DialogHeader className='border-b border-border px-5 pt-5 pb-4'>
            <DialogTitle className='font-jakarta text-base font-bold'>
              Solicitar saque
            </DialogTitle>
            <DialogDescription className='text-xs'>
              Transfira o saldo disponível diretamente para a conta bancária do
              clube via Pix D+0 sem tarifa.
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4 p-5 text-xs'>
            <div className='flex items-center justify-between rounded-lg border border-border bg-muted/25 px-3.5 py-3'>
              <span className='text-muted-foreground'>Saldo disponível</span>
              <span className='font-mono text-base font-bold text-success-foreground tabular-nums'>
                {formatCurrencyCents(availableBalanceCents)}
              </span>
            </div>

            <div className='flex items-start gap-2.5 rounded-lg border border-border px-3.5 py-3'>
              <Landmark
                aria-hidden='true'
                className='mt-0.5 size-4 shrink-0 text-muted-foreground'
              />
              <div className='space-y-0.5'>
                <div className='font-semibold text-foreground'>
                  Banco Itaú · Ag 0412 · CC 88421-0
                </div>
                <div className='text-[11px] text-muted-foreground'>
                  Chave Pix CNPJ · Café Raiz Clube Ltda.
                </div>
              </div>
            </div>

            <div className='space-y-1.5'>
              <div className='flex items-center justify-between gap-2'>
                <Label htmlFor='withdraw-amount' className='text-xs'>
                  Valor do saque (R$)
                </Label>
                <button
                  type='button'
                  onClick={handleFillMax}
                  disabled={availableBalanceCents <= 0}
                  className='text-[11px] font-semibold text-brand-text underline-offset-2 hover:underline disabled:opacity-50'
                >
                  Sacar tudo
                </button>
              </div>
              <Input
                id='withdraw-amount'
                value={amountBrl}
                onChange={(e) => {
                  setAmountBrl(e.target.value)
                  if (error) setError(null)
                }}
                placeholder='Ex.: 2.500,00'
                className='h-9 font-mono text-sm'
              />
              {error && (
                <p role='alert' className='text-[11px] text-danger-foreground'>
                  {error}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className='border-t border-border bg-muted/20 px-5 py-3.5 sm:flex-row sm:justify-end'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => handleOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type='submit'
              size='sm'
              disabled={availableBalanceCents <= 0}
            >
              Confirmar saque
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
