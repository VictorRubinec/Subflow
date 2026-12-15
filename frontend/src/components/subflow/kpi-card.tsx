import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

type DeltaVariant = 'success' | 'warning' | 'danger' | 'info' | 'brand' | 'neutral'

interface KpiCardProps {
  label: string
  value: string
  delta?: string
  deltaVariant?: DeltaVariant
  helper?: string
  trailing?: ReactNode
  footer?: ReactNode
}

export function KpiCard({
  label,
  value,
  delta,
  deltaVariant = 'neutral',
  helper,
  trailing,
  footer,
}: KpiCardProps) {
  return (
    <Card className='gap-2.5 py-4'>
      <CardContent className='flex h-full flex-col justify-between gap-2.5 px-4'>
        <div className='flex items-center justify-between gap-2'>
          <span className='text-xs font-medium text-muted-foreground'>
            {label}
          </span>
          {delta && (
            <Badge variant={deltaVariant} className='font-mono text-[11px]'>
              {delta}
            </Badge>
          )}
        </div>

        <div className='flex items-end justify-between gap-2'>
          <div className='font-mono text-2xl font-semibold tracking-tight tabular-nums'>
            {value}
          </div>
          {trailing}
        </div>

        {helper && <p className='text-xs text-muted-foreground'>{helper}</p>}
        {footer}
      </CardContent>
    </Card>
  )
}
