import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'

interface PageHeaderProps {
  title: string
  description?: string
  badge?: string
  actions?: ReactNode
}

export function PageHeader({
  title,
  description,
  badge,
  actions,
}: PageHeaderProps) {
  return (
    <div className='flex flex-wrap items-end justify-between gap-4'>
      <div className='space-y-0.5'>
        <h1 className='font-jakarta text-2xl font-bold tracking-tight'>
          {title}
        </h1>
        {description && (
          <p className='text-sm text-muted-foreground'>{description}</p>
        )}
      </div>
      {(badge || actions) && (
        <div className='flex flex-wrap items-center gap-2'>
          {badge && <Badge variant='brand'>{badge}</Badge>}
          {actions}
        </div>
      )}
    </div>
  )
}
