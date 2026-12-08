import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { ConfigError } from '@/components/config-error'
import { EnvironmentBanner } from '@/components/environment-banner'
import { SiteHeader } from '@/components/site-header'
import { checkPublicEnv } from '@/lib/env'
import './globals.css'

// Lokaly Sans — custom brand typeface (docs/design-system.md, files in assets/fonts/LokalySans)
const lokalySans = localFont({
  src: [
    { path: '../../assets/fonts/LokalySans/WEB/LokalySans-Regular.woff', weight: '400', style: 'normal' },
    { path: '../../assets/fonts/LokalySans/WEB/LokalySans-Medium.woff', weight: '500', style: 'normal' },
    { path: '../../assets/fonts/LokalySans/WEB/LokalySans-SemiBold.woff', weight: '600', style: 'normal' },
    { path: '../../assets/fonts/LokalySans/WEB/LokalySans-Bold.woff', weight: '700', style: 'normal' },
  ],
  variable: '--font-lokaly-sans',
  display: 'swap',
  fallback: ['Figtree', 'system-ui', 'sans-serif'],
})

export const metadata: Metadata = {
  title: 'LOKALY',
  description: 'Der Marktplatz für lokale Hersteller und Läden in Lübeck und Ostholstein.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const config = checkPublicEnv()

  if (!config.ok) {
    // Details only for the developer: in the terminal, never the values.
    console.error(
      '[LOKALY] Einstellungen fehlen oder sind ungültig: ' + config.problems.map((p) => `${p.name} (${p.reason})`).join(', ')
    )
  }

  return (
    <html lang="de" className={lokalySans.variable}>
      <body className="font-sans antialiased">
        {config.ok ? (
          <>
            {/* Banner and header stick together, so the header never shifts while scrolling */}
            <div className="sticky top-0 z-40">
              <EnvironmentBanner appEnv={config.env.appEnv} />
              <SiteHeader />
            </div>
            {children}
          </>
        ) : (
          <ConfigError problems={config.problems} showDetails={process.env.NODE_ENV !== 'production'} />
        )}
      </body>
    </html>
  )
}
