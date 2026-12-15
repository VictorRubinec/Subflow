import { Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export interface ContractExampleData {
  title: string
  subtitle: string
  requestCode?: string
  responseCode: string
}

interface ContractExampleModalProps {
  example: ContractExampleData | null
  onClose: () => void
}

export function ContractExampleModal({
  example,
  onClose,
}: ContractExampleModalProps) {
  if (!example) {
    return (
      <Dialog open={false} onOpenChange={(open) => !open && onClose()}>
        <DialogContent />
      </Dialog>
    )
  }

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // ignore clipboard errors
    }
    toast.success('Código copiado para a área de transferência.')
  }

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl'>
        <DialogHeader className='border-b border-border px-5 pt-5 pb-4'>
          <DialogTitle className='font-mono text-sm font-bold'>
            {example.title}
          </DialogTitle>
          <DialogDescription className='text-xs'>
            {example.subtitle}
          </DialogDescription>
        </DialogHeader>

        <div className='flex-1 space-y-4 overflow-y-auto p-5 text-xs'>
          {example.requestCode && (
            <div className='space-y-1.5'>
              <div className='flex items-center justify-between'>
                <span className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                  Requisição (cURL)
                </span>
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='h-6 px-2 text-[11px]'
                  onClick={() => copyText(example.requestCode!)}
                >
                  <Copy className='size-3' aria-hidden='true' />
                  Copiar
                </Button>
              </div>
              <pre className='overflow-x-auto rounded-md border border-border bg-muted/40 p-3 font-mono text-[11px] leading-relaxed text-foreground'>
                {example.requestCode}
              </pre>
            </div>
          )}

          <div className='space-y-1.5'>
            <div className='flex items-center justify-between'>
              <span className='text-[11px] font-semibold tracking-wider text-muted-foreground uppercase'>
                {example.requestCode ? 'Resposta JSON' : 'Payload JSON'}
              </span>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='h-6 px-2 text-[11px]'
                onClick={() => copyText(example.responseCode)}
              >
                <Copy className='size-3' aria-hidden='true' />
                Copiar
              </Button>
            </div>
            <pre className='overflow-x-auto rounded-md border border-border bg-muted/40 p-3 font-mono text-[11px] leading-relaxed text-foreground'>
              {example.responseCode}
            </pre>
          </div>
        </div>

        <DialogFooter className='border-t border-border bg-muted/20 px-5 py-3.5 sm:justify-end'>
          <Button type='button' size='sm' onClick={onClose}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
