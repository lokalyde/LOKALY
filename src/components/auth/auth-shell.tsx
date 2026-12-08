/** PROJ-2: Centered, narrow column for all sign-in pages (mobile first). */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex justify-center px-4 py-8 md:py-16">
      <div className="w-full max-w-[420px] space-y-4">{children}</div>
    </main>
  )
}
