/** PROJ-4: admin.lokaly.de/robots.txt – keep every search engine out of the admin panel. */
export function GET() {
  return new Response('User-agent: *\nDisallow: /\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}
