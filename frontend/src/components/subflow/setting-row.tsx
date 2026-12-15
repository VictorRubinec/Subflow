import type { ReactNode } from 'react'

interface SettingRowProps {
  id: string
  title: string
  description?: string
  children: ReactNode
}

export function SettingRow({
  id,
  title,
  description,
  children,
}: SettingRowProps) {
  return (
    <div className='flex flex-col items-start justify-between gap-2.5 border-b border-border py-3 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:gap-3'>
      <div className='min-w-0 flex-1'>
        <div id={id} className='text-sm font-medium text-foreground'>
          {title}
        </div>
        {description && (
          <p className='text-xs text-muted-foreground'>{description}</p>
        )}
      </div>
      <div className='flex max-w-full shrink-0 flex-wrap items-center gap-2'>
        {children}
      </div>
    </div>
  )
}
