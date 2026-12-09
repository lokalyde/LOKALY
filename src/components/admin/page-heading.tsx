/**
 * PROJ-4: Page title of an admin page as on Airbnb's host pages: large and bold on
 * the left, controls (pills, buttons) on the right in the same row.
 */
export function PageHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
      <h1 className="text-[32px] font-medium leading-tight tracking-[-0.03em] text-ink md:text-[40px]">{title}</h1>
      {children}
    </div>
  )
}
