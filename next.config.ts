import type { NextConfig } from 'next'

/**
 * Security headers for every page (docs/production/security-headers.md).
 * The admin address adds stricter ones in the proxy (noindex, frame-ancestors, same-origin referrer).
 */
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(self)' },
]

const nextConfig: NextConfig = {
  // Development only: lets a phone in the same Wi-Fi open the dev server (e.g. http://192.168.178.45:3000).
  allowedDevOrigins: ['192.168.178.45', '192.168.*.*'],
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

export default nextConfig
