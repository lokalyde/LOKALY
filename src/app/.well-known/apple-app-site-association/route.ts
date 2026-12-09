import { appleAppSiteAssociation } from '@/lib/app-links/config'

// PROJ-3: iPhone app links (read by iOS when the app is installed). Served as JSON without file extension.
export function GET() {
  const body = appleAppSiteAssociation(process.env.APPLE_TEAM_ID)
  if (!body) return new Response('Not found', { status: 404 })
  return Response.json(body, { headers: { 'Cache-Control': 'public, max-age=3600' } })
}
