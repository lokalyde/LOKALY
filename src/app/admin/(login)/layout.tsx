import Image from 'next/image'

/**
 * PROJ-4: Admin sign-in pages: the card centered over a full-screen picture with a
 * light white veil, no menu.
 * The picture is a PLACEHOLDER: replace public/admin/anmelden-hintergrund.svg
 * (or point `src` at a photo) once the real picture is chosen.
 */
export default function AdminLoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex flex-1">
      <Image src="/admin/anmelden-hintergrund.svg" alt="" fill priority unoptimized className="object-cover" aria-hidden="true" />
      <div className="absolute inset-0 bg-snow/40" aria-hidden="true" />
      <main className="relative flex w-full justify-center px-4 py-8 sm:items-center sm:py-16">
        <div className="w-full max-w-[440px]">{children}</div>
      </main>
    </div>
  )
}
