import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface SettingsSectionProps {
  title: string
  description?: React.ReactNode
  children: React.ReactNode
  id?: string
}

/** PROJ-2: One block on the account settings page. */
export function SettingsSection({ title, description, children, id }: SettingsSectionProps) {
  return (
    <Card id={id} className="rounded-lg border-none shadow-none">
      <CardHeader className="space-y-1 p-5 pb-3 md:p-6 md:pb-3">
        <CardTitle>
          <h2 className="text-base font-semibold text-ink">{title}</h2>
        </CardTitle>
        {description && <CardDescription className="text-sm text-pebble">{description}</CardDescription>}
      </CardHeader>
      <CardContent className="p-5 pt-0 md:p-6 md:pt-0">{children}</CardContent>
    </Card>
  )
}
