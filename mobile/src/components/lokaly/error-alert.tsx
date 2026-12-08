import { CircleAlert, Info } from 'lucide-react-native'
import { Alert, AlertDescription } from '@/components/ui/alert'

/** PROJ-3: Error or note above a form (read out by screen readers). */
export function ErrorAlert({ children, tone = 'error' }: { children: React.ReactNode; tone?: 'error' | 'info' }) {
  return (
    <Alert icon={tone === 'error' ? CircleAlert : Info} variant={tone === 'error' ? 'destructive' : 'default'}>
      <AlertDescription className={tone === 'error' ? 'text-destructive' : 'text-ink'}>{children}</AlertDescription>
    </Alert>
  )
}
