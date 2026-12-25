'use client'

import * as React from 'react'
import { X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { closeButtonClass } from '@/components/close-button'
import { cn } from '@/lib/utils'

interface ResponsivePanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: React.ReactNode
  /** Computer: side panel from the right (default) or a window in the middle */
  desktop?: 'sheet' | 'dialog'
  /** Fixed bar at the bottom, e.g. the button "Fertig" */
  footer?: React.ReactNode
  /** Window only: narrower but taller, e.g. a list of choices stacked above another window */
  narrow?: boolean
}

/**
 * PROJ-52: A panel that slides in from the right on computers (or opens as a window in the
 * middle). Below 1024 px – phones and tablets in portrait – it is the same full-height sheet
 * rising from the bottom as the side panel of "Shop bearbeiten" (data-sheet, globals.css),
 * same look, same movement (founder's request 2026-12-22).
 */
export function ResponsivePanel({ open, onOpenChange, title, description, children, desktop = 'sheet', footer, narrow = false }: ResponsivePanelProps) {
  // Below 1024 px header, body and footer use the side panel's measures.
  const header = 'max-lg:border-0 max-lg:px-8 max-lg:pb-4 max-lg:pt-10 max-lg:text-left'
  const heading = 'max-lg:pr-10 max-lg:text-[24px] max-lg:font-medium max-lg:leading-tight max-lg:tracking-[-0.02em]'
  const intro = 'max-lg:mt-2 max-lg:text-[15px] max-lg:leading-normal'
  const body = 'min-h-0 flex-1 overflow-y-auto max-lg:px-8 max-lg:pb-[calc(40px+env(safe-area-inset-bottom))] max-lg:pt-2'
  const bar = 'max-lg:flex max-lg:min-h-20 max-lg:shrink-0 max-lg:items-center max-lg:px-8 max-lg:pb-[env(safe-area-inset-bottom)] max-lg:py-0 max-lg:[&>*]:w-full'

  if (desktop === 'dialog') {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className={cn(
            'flex flex-col gap-0 overflow-hidden rounded-[32px] border-0 bg-snow p-0 motion-reduce:!animate-none',
            narrow ? 'max-h-[92dvh] max-w-[440px] lg:h-[min(760px,92dvh)]' : 'max-h-[85dvh] max-w-[560px]',
          )}
        >
          <div className={cn('border-b border-linen px-6 py-5 text-center', header)}>
            <DialogTitle className={cn('text-base font-semibold text-ink', heading)}>{title}</DialogTitle>
            {description && <DialogDescription className={cn('mt-1 text-sm text-pebble', intro)}>{description}</DialogDescription>}
          </div>
          <div className={cn('px-6 py-4', body, footer && 'max-lg:pb-6')}>{children}</div>
          {footer && <div className={cn('border-t border-linen px-6 py-4', bar)}>{footer}</div>}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right-lg" showClose={false} className="flex w-full flex-col gap-0 overflow-hidden border-l-0 bg-snow p-0 lg:max-w-[480px] lg:rounded-l-2xl">
        <div className={cn('flex items-start justify-between gap-4 px-8 pb-2 pt-8', header)}>
          <div className="min-w-0">
            <SheetTitle className={cn('text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink', heading, 'max-lg:pr-0')}>{title}</SheetTitle>
            {description && <SheetDescription className={cn('mt-2 text-base text-pebble', intro)}>{description}</SheetDescription>}
          </div>
          <SheetClose className={cn(closeButtonClass, '-mr-2 max-lg:-mt-1')} aria-label="Schließen">
            <X className="h-[18px] w-[18px]" aria-hidden="true" />
          </SheetClose>
        </div>
        <div className={cn('px-8 pb-8', body, footer && 'max-lg:pb-6')}>{children}</div>
        {footer && <div className={cn('border-t border-linen px-8 py-4', bar)}>{footer}</div>}
      </SheetContent>
    </Sheet>
  )
}
