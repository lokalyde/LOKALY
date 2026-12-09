import { Button } from '@/components/ui/button'

/** PROJ-4: Sign out of the admin panel – a plain form to /abmelden, works without JavaScript. */
export function SignOutLink({ label = 'Abmelden' }: { label?: string }) {
  return (
    <form action="/abmelden" method="post">
      <Button type="submit" variant="link" className="h-auto p-0 text-sm text-pebble hover:text-ink">
        {label}
      </Button>
    </form>
  )
}
