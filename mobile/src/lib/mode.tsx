import AsyncStorage from '@react-native-async-storage/async-storage'
import * as React from 'react'
import { useAuth } from '@/lib/auth'

export type AppMode = 'einkaufen' | 'laden'

const storageKey = (userId: string) => `lokaly:mode:${userId}`

interface ModeState {
  /** false while the remembered mode is being read */
  ready: boolean
  mode: AppMode
  setMode: (mode: AppMode) => Promise<void>
}

const ModeContext = React.createContext<ModeState | null>(null)

/**
 * PROJ-3: "Einkaufen" or "Mein Laden". Remembered per account on this phone.
 * Only a reminder – whether someone is a merchant is always decided by the role.
 */
export function ModeProvider({ children }: { children: React.ReactNode }) {
  const { ready: authReady, userId, isMerchant } = useAuth()
  // Remembered mode together with the account it was read for
  const [loaded, setLoaded] = React.useState<{ userId: string; mode: AppMode } | null>(null)

  React.useEffect(() => {
    if (!authReady || !userId) return
    let active = true
    AsyncStorage.getItem(storageKey(userId))
      .then((value) => (value === 'laden' ? 'laden' : 'einkaufen'))
      .catch((): AppMode => 'einkaufen')
      .then((mode) => {
        if (active) setLoaded({ userId, mode })
      })
    return () => {
      active = false
    }
  }, [authReady, userId])

  const setMode = React.useCallback(
    async (mode: AppMode) => {
      if (!userId) return
      setLoaded({ userId, mode })
      await AsyncStorage.setItem(storageKey(userId), mode).catch(() => undefined)
    },
    [userId]
  )

  const current = userId && loaded?.userId === userId ? loaded : null
  const ready = authReady && (!userId || current !== null)
  // Without the merchant role there is no shop mode, whatever was remembered.
  const mode: AppMode = current?.mode === 'laden' && isMerchant ? 'laden' : 'einkaufen'
  return <ModeContext.Provider value={{ ready, mode, setMode }}>{children}</ModeContext.Provider>
}

export function useMode() {
  const ctx = React.useContext(ModeContext)
  if (!ctx) throw new Error('useMode must be used inside ModeProvider')
  return ctx
}
