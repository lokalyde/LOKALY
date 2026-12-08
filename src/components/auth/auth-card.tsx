import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

interface AuthCardProps {
  title: string
  description?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
}

/** PROJ-2: White card on the Paper canvas used by every sign-in page. */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <Card className="w-full rounded-lg border-none shadow-none">
      <CardHeader className="space-y-2 p-6 pb-4 md:p-8 md:pb-4">
        <CardTitle>
          <h1 className="text-[22px] font-medium leading-[1.18] tracking-[-0.02em] text-ink">{title}</h1>
        </CardTitle>
        {description && <CardDescription className="text-sm text-pebble">{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-5 p-6 pt-0 md:px-8">{children}</CardContent>
      {footer && (
        <CardFooter className="flex flex-col items-start gap-2 border-t border-linen p-6 text-sm text-pebble md:px-8">
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}
