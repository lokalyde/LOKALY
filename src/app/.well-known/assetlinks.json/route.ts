import { assetLinks } from '@/lib/app-links/config'

// PROJ-3: Android app links (checked by Android when the app is installed).
export function GET() {
  const body = assetLinks(process.env.ANDROID_CERT_FINGERPRINTS)
  if (!body) return new Response('Not found', { status: 404 })
  return Response.json(body, { headers: { 'Cache-Control': 'public, max-age=3600' } })
}
