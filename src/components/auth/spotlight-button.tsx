'use client'

import * as React from 'react'
import { Button, type ButtonProps } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * PROJ-4: Tealy button with a soft light that follows the mouse while hovering
 * (Tealy Light, the hover colour of the design system). Touch devices and people
 * who prefer reduced motion see the plain button.
 */
export const SpotlightButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, children, onPointerMove, ...props }, ref) => {
    function follow(event: React.PointerEvent<HTMLButtonElement>) {
      const box = event.currentTarget.getBoundingClientRect()
      event.currentTarget.style.setProperty('--spot-x', `${event.clientX - box.left}px`)
      event.currentTarget.style.setProperty('--spot-y', `${event.clientY - box.top}px`)
      onPointerMove?.(event)
    }

    return (
      <Button
        ref={ref}
        variant="brand"
        className={cn('group/spot relative isolate overflow-hidden hover:bg-tealy', className)}
        onPointerMove={follow}
        {...props}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 [background:radial-gradient(180px_circle_at_var(--spot-x,50%)_var(--spot-y,50%),rgba(42,158,171,0.9),transparent_70%)] motion-reduce:hidden group-hover/spot:opacity-100 group-disabled/spot:hidden"
        />
        {children}
      </Button>
    )
  }
)
SpotlightButton.displayName = 'SpotlightButton'
