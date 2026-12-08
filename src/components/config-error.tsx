import { AlertTriangle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface ConfigProblem {
  name: string
  reason: string
}

interface ConfigErrorProps {
  problems: ConfigProblem[]
  /** true during development: list the affected settings (names only) */
  showDetails: boolean
}

/**
 * PROJ-1: Shown instead of the app when required settings are missing or invalid.
 *
 * - During development (`showDetails`): names every setting and what is wrong,
 *   so it can be fixed in .env.local. Never shows any values.
 * - In production: visitors only see a neutral "back soon" message; details go
 *   to the server log.
 */
export function ConfigError({ problems, showDetails }: ConfigErrorProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
      <Card className="w-full max-w-lg border-none shadow-none">
        <CardHeader className="space-y-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- static SVG logo, no optimisation needed */}
          <img src="/brand/lokaly-teal.svg" alt="LOKALY" width={120} height={27} className="h-auto w-[120px]" />
          {showDetails ? (
            <>
              <CardTitle>
                <h1 className="text-[22px] font-medium leading-[1.18] tracking-[-0.02em] text-ink">
                  LOKALY ist noch nicht vollständig eingerichtet
                </h1>
              </CardTitle>
              <CardDescription className="text-sm text-pebble">
                Die App kann ohne diese Einstellungen nicht starten. Es werden nur die Namen angezeigt, nie die Werte.
              </CardDescription>
            </>
          ) : (
            <>
              <CardTitle>
                <h1 className="text-[22px] font-medium leading-[1.18] tracking-[-0.02em] text-ink">
                  Wir sind gleich wieder für dich da
                </h1>
              </CardTitle>
              <CardDescription className="text-sm text-pebble">
                LOKALY ist gerade nicht erreichbar. Bitte versuche es in ein paar Minuten noch einmal.
              </CardDescription>
            </>
          )}
        </CardHeader>

        {showDetails && (
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <AlertTitle>
                {problems.length === 1 ? '1 Einstellung fehlt oder ist ungültig' : `${problems.length} Einstellungen fehlen oder sind ungültig`}
              </AlertTitle>
              <AlertDescription>
                <ul className="mt-2 space-y-1">
                  {problems.map((p) => (
                    <li key={p.name}>
                      <code className="rounded bg-paper px-1 py-0.5 font-mono text-xs text-ink">{p.name}</code>{' '}
                      <span>{p.reason}</span>
                    </li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>

            <ol className="list-inside list-decimal space-y-1 text-pebble">
              <li>
                Datei <code className="font-mono text-xs text-ink">.env.local</code> im Projektordner öffnen
              </li>
              <li>Fehlende Einträge ergänzen (Werte aus dem Supabase-Dashboard → Project Settings → API Keys)</li>
              <li>
                Entwicklungsserver neu starten (<code className="font-mono text-xs text-ink">Ctrl + C</code>, dann{' '}
                <code className="font-mono text-xs text-ink">npm run dev</code>)
              </li>
            </ol>
            <p className="text-pebble">
              Prüfen lässt sich alles mit <code className="font-mono text-xs text-ink">npm run verify:supabase</code>.
            </p>
          </CardContent>
        )}
      </Card>
    </main>
  )
}
