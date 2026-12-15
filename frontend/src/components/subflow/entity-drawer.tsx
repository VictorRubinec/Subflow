import type { ReactNode } from 'react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

interface EntityDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}

export function EntityDrawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
}: EntityDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex w-full flex-col gap-0 p-0 sm:max-w-md'>
        <SheetHeader className='border-b border-border px-5 py-4'>
          <SheetTitle className='font-jakarta text-base'>{title}</SheetTitle>
          {description && (
            <SheetDescription className='text-xs'>
              {description}
            </SheetDescription>
          )}
        </SheetHeader>

        <div className='flex-1 space-y-4 overflow-y-auto p-5'>{children}</div>

        {footer && (
          <SheetFooter className='border-t border-border px-5 py-3.5 sm:flex-row sm:justify-between'>
            {footer}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}
