/**
 * PROJ-2: White page with the sign-in card centered (mobile first).
 * The white area is a placeholder for a later background image.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-[calc(100dvh-4rem)] justify-center bg-snow px-4 py-8 sm:items-center sm:py-16 md:min-h-[calc(100dvh-5rem)]">
      <div className="w-full max-w-[480px]">{children}</div>
    </main>
  )
}
