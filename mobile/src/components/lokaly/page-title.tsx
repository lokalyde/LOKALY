import { Text } from '@/components/ui/text'

/** PROJ-3: Large screen title (28 px, bold, tight) as in the design system. */
export function PageTitle({ children }: { children: React.ReactNode }) {
  return (
    <Text role="heading" className="mb-4 text-[28px] font-bold leading-tight tracking-tight text-ink">
      {children}
    </Text>
  )
}
