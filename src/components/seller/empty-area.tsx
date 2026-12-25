import type { LucideIcon } from 'lucide-react'

/** PROJ-52: Friendly empty state of an area that is not built yet (Bestellungen, Produkte). */
export function EmptyArea({ heading, title, text, icon: Icon }: { heading: string; title: string; text: string; icon: LucideIcon }) {
  return (
    <main className="mx-auto w-full max-w-[1120px] px-6 pb-16 pt-8 md:px-10 md:pt-12">
      <h1 className="text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink md:text-[32px]">{heading}</h1>
      <section className="mx-auto mt-16 flex max-w-md flex-col items-center text-center motion-safe:animate-fade-in">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-paper">
          <Icon className="h-10 w-10 text-tealy" strokeWidth={1.25} aria-hidden="true" />
        </span>
        <h2 className="mt-6 text-[22px] font-medium tracking-[-0.02em] text-ink">{title}</h2>
        <p className="mt-2 text-base text-pebble">{text}</p>
      </section>
    </main>
  )
}
