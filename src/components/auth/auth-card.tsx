import Image from 'next/image'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

interface AuthCardProps {
  title: string
  description?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
}

/**
 * PROJ-2: Floating sign-in card: logo on top, centered title, soft shadow,
 * large rounded corners (24px, from tablet width 32px), fades in gently.
 * Design rules: docs/design-system.md → "Dialog-Karte" and "Bewegung und Übergänge".
 */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <Card className="w-full rounded-[24px] border-none bg-snow shadow-[0_6px_28px_rgba(0,0,0,0.14)] [view-transition-name:auth-card] motion-safe:animate-rise-in sm:rounded-[32px]">
      <CardHeader className="items-center space-y-3 px-6 pb-6 pt-10 text-center sm:px-10">
        <Image src="/brand/lokaly-teal.svg" alt="" width={104} height={23} aria-hidden="true" />
        <CardTitle>
          <h1 className="pt-2 text-[24px] font-medium leading-tight tracking-[-0.02em] text-ink sm:text-[28px]">{title}</h1>
        </CardTitle>
        {description && <CardDescription className="max-w-sm text-sm text-pebble">{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-5 px-6 pb-10 sm:px-10">{children}</CardContent>
      {footer && (
        <CardFooter className="-mt-4 flex flex-col items-center gap-2 px-6 pb-10 text-center text-sm text-pebble sm:px-10">
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}
