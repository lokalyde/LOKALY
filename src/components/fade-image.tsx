'use client'

import * as React from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

/**
 * A picture that fades in once it has loaded. Until then its frame shows a light grey
 * placeholder (set by the parent), so nothing pops in hard – like Airbnb's photo grids.
 */
export function FadeImage({ className, onLoad, alt, ...props }: React.ComponentProps<typeof Image>) {
  const [loaded, setLoaded] = React.useState(false)
  return (
    <Image
      {...props}
      alt={alt}
      onLoad={(event) => {
        setLoaded(true)
        onLoad?.(event)
      }}
      className={cn(
        'transition-opacity duration-300 [transition-timing-function:cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none',
        loaded ? 'opacity-100' : 'opacity-0',
        className,
      )}
    />
  )
}
