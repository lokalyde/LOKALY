/** PROJ-4: Admin sign-in pages: the card centered on the quiet canvas, no menu. */
export default function AdminLoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-[calc(100dvh-2rem)] justify-center px-4 py-8 sm:items-center sm:py-16">
      <div className="w-full max-w-[440px]">{children}</div>
    </main>
  )
}
