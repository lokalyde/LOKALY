import type { NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

// PROJ-2: Next.js 16 "proxy" (formerly middleware) – see src/lib/supabase/proxy.ts
export async function proxy(request: NextRequest) {
  return updateSession(request)
}

export const config = {
  matcher: [
    // Everything except Next.js internals and static files (images, fonts, icons)
    '/((?!_next/static|_next/image|favicon.ico|brand/|laden-bilder/|produkt-bilder/|\\.well-known/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)',
  ],
}
