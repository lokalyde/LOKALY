import { Button } from '@/components/ui/button'
import { signOut } from '@/lib/auth/actions'

interface SignOutButtonProps {
  label?: string
}

/** PROJ-2: Plain form button – works without JavaScript. */
export function SignOutButton({ label = 'Abmelden' }: SignOutButtonProps) {
  return (
    <form action={signOut}>
      <Button type="submit" variant="link" className="h-auto p-0 text-sm text-pebble hover:text-ink">
        {label}
      </Button>
    </form>
  )
}
