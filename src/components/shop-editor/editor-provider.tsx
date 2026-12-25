'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { EditorResult, Shop } from '@shared/shop-editor/shop'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

/**
 * PROJ-7: State of the shop editor on one page: the shop as last saved, whether the
 * access was withdrawn meanwhile, and the question before leaving unsaved changes.
 */

interface EditorContextValue {
  shop: Shop
  today: string
  /** First name of the owner (from the account), for "Über dich" */
  ownerFirstName: string | null
  locked: boolean
  /** Takes the answer of a save: new shop state, or the lock. */
  apply: (result: EditorResult) => EditorResult
  dirty: boolean
  setDirty: (dirty: boolean) => void
  /** Goes to `href`, after asking when there are unsaved changes. */
  leave: (href: string) => void
}

const EditorContext = React.createContext<EditorContextValue | null>(null)

export function useEditor() {
  const value = React.useContext(EditorContext)
  if (!value) throw new Error('useEditor outside of EditorProvider')
  return value
}

export function EditorProvider({
  shop: initial,
  today,
  ownerFirstName = null,
  children,
}: {
  shop: Shop
  today: string
  ownerFirstName?: string | null
  children: React.ReactNode
}) {
  const [shop, setShop] = React.useState(initial)
  const [locked, setLocked] = React.useState(false)
  const [dirty, setDirty] = React.useState(false)
  const [pending, setPending] = React.useState<string | null>(null)
  const router = useRouter()

  // New data from the server (e.g. after moving to another section).
  React.useEffect(() => setShop(initial), [initial])

  // Closing the tab or reloading with unsaved changes: the browser asks.
  React.useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const apply = React.useCallback((result: EditorResult) => {
    if (result.ok) setShop(result.shop)
    else if (result.code === 'gesperrt') setLocked(true)
    return result
  }, [])

  const leave = React.useCallback(
    (href: string) => {
      if (dirty) return setPending(href)
      router.push(href)
    },
    [dirty, router],
  )

  const value = React.useMemo(
    () => ({ shop, today, ownerFirstName, locked, apply, dirty, setDirty, leave }),
    [shop, today, ownerFirstName, locked, apply, dirty, leave],
  )

  return (
    <EditorContext.Provider value={value}>
      {children}
      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Änderungen verwerfen?</AlertDialogTitle>
            <AlertDialogDescription>Du hast in diesem Bereich etwas geändert und noch nicht gespeichert.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Weiter bearbeiten</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const href = pending
                setDirty(false)
                setPending(null)
                if (href) router.push(href)
              }}
            >
              Verwerfen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </EditorContext.Provider>
  )
}

/** Link inside the editor that asks before unsaved changes are lost. */
export function EditorLink({ href, onClick, ...props }: React.ComponentProps<typeof Link> & { href: string }) {
  const { dirty, leave } = useEditor()
  return (
    <Link
      href={href}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || !dirty || event.metaKey || event.ctrlKey || event.shiftKey) return
        event.preventDefault()
        leave(href)
      }}
    />
  )
}
