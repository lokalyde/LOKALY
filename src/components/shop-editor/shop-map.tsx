'use client'

import dynamic from 'next/dynamic'
import { cn } from '@/lib/utils'
import type { ShopMapViewProps } from './shop-map-view'

/** PROJ-7 "Ort": the map, loaded only in the browser (MapLibre needs WebGL); grey until it is there. */
const View = dynamic(() => import('./shop-map-view'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-paper" aria-hidden="true" />,
})

export function ShopMap({ className, ...props }: ShopMapViewProps) {
  return (
    <div className={cn('relative', className)}>
      <View {...props} className="absolute inset-0" />
    </div>
  )
}
