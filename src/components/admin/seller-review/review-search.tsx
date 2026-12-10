'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { listHref, SEARCH_MAX } from '@/lib/seller-review/review'

/**
 * PROJ-6: Search across all tabs (shop name, town, owner, email address).
 * Searching opens the first tab with hits; the counters show the hits per tab.
 */
export function ReviewSearch({ query }: { query: string }) {
  const router = useRouter()
  const [value, setValue] = React.useState(query)

  React.useEffect(() => setValue(query), [query])

  function submit(event: React.FormEvent) {
    event.preventDefault()
    router.push(listHref({ query: value.trim() }), { scroll: false })
  }

  return (
    <form role="search" aria-label="Anträge durchsuchen" onSubmit={submit} className="w-full lg:w-[360px]">
      <div className="flex h-12 items-center gap-1 rounded-full border border-linen bg-snow pl-2 pr-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-shadow duration-150 focus-within:shadow-[0_4px_14px_rgba(0,0,0,0.12)]">
        <Input
          type="search"
          value={value}
          maxLength={SEARCH_MAX}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Laden, Ort, Name oder E-Mail"
          aria-label="Suche nach Laden, Ort, Name oder E-Mail-Adresse"
          className="h-10 min-w-0 flex-1 border-0 bg-transparent text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Suche leeren"
            onClick={() => {
              setValue('')
              router.push(listHref({}), { scroll: false })
            }}
            className="h-8 w-8 rounded-full text-pebble hover:bg-cloud hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
        <Button type="submit" size="icon" aria-label="Suchen" className="h-9 w-9 rounded-full bg-tealy text-snow hover:bg-tealy/90">
          <Search className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  )
}
