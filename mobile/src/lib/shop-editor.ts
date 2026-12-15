import { useQuery, useQueryClient } from '@tanstack/react-query'
import { randomUUID } from 'expo-crypto'
import * as React from 'react'
import { editorApi, readOwnShop, type Loaded } from '@shared/shop-editor/client'
import type { EditorResult, Shop } from '@shared/shop-editor/shop'
import { useAuth } from '@/lib/auth'
import { offlineMessage } from '@/lib/network'
import { supabase } from '@/lib/supabase'

/**
 * PROJ-7: The shop editor in the app talks directly to the database functions (shop_*),
 * with the same checks and messages as the website (shared/shop-editor/client.ts).
 * The shop is kept in the app's data cache; every answer of a save replaces it.
 */

export const editor = editorApi(supabase, { newId: randomUUID })

const key = (userId: string | null) => ['shop-editor', userId] as const

export function useShopQuery() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: key(userId),
    enabled: Boolean(userId),
    queryFn: (): Promise<Loaded> => readOwnShop(supabase, randomUUID),
  })
}

/** Editor state for the screens of an opened shop (only used below the "ok" state). */
export function useEditor() {
  const { userId } = useAuth()
  const client = useQueryClient()
  const { data } = useShopQuery()
  if (data?.kind !== 'ok') throw new Error('useEditor without a loaded shop')
  const { shop, today } = data

  /** Takes the answer of a save: new shop state, or the lock (shows the locked view). */
  const apply = React.useCallback(
    (result: EditorResult) => {
      if (result.ok) client.setQueryData<Loaded>(key(userId), (old) => (old?.kind === 'ok' ? { ...old, shop: result.shop } : old))
      else if (result.code === 'gesperrt') client.setQueryData<Loaded>(key(userId), { kind: 'gesperrt' })
      return result
    },
    [client, userId],
  )

  /** Runs a save (after checking the connection) and applies its answer. */
  const run = React.useCallback(
    async (action: () => Promise<EditorResult>): Promise<EditorResult> => {
      const offline = offlineMessage()
      if (offline) return { ok: false, code: 'failed', message: offline }
      return apply(await action())
    },
    [apply],
  )

  /** Shows a newer state (e.g. "Neuen Stand laden" after a conflict). */
  const show = React.useCallback((next: Shop) => apply({ ok: true, shop: next }), [apply])

  return { shop, today, run, show }
}
