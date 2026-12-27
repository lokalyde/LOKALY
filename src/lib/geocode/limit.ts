/**
 * PROJ-7 "Ort", BUG-3 of PROJ-52 (2026-12-27): limits for the address search (/api/geocode).
 *
 * Nominatim (OpenStreetMap) allows at most one request per second and asks for caching;
 * otherwise it may block us. So the server:
 *   - lets each account search at most 10 times a minute and 60 times a day,
 *   - sends at most one request per second to Nominatim (others wait briefly or get "busy"),
 *   - remembers answers for a day, so the same address is asked only once.
 *
 * Kept in the memory of the server process (no extra service). On Vercel every running
 * instance has its own memory – the limits then apply per instance, which still caps each
 * instance well below Nominatim's rule. A shared store can replace this later.
 */

export interface UserLimit {
  perMinute: number
  perDay: number
}

export const USER_LIMIT: UserLimit = { perMinute: 10, perDay: 60 }

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

/** Counts searches per account in a sliding minute and a sliding day. */
export function createUserLimiter(limit: UserLimit = USER_LIMIT, now: () => number = Date.now) {
  const hits = new Map<string, number[]>()
  return {
    /** Records a search; false when the account is over its limit (nothing is recorded then). */
    take(userId: string): boolean {
      const t = now()
      const recent = (hits.get(userId) ?? []).filter((at) => t - at < DAY)
      const lastMinute = recent.filter((at) => t - at < MINUTE).length
      if (lastMinute >= limit.perMinute || recent.length >= limit.perDay) {
        hits.set(userId, recent)
        return false
      }
      recent.push(t)
      hits.set(userId, recent)
      // Forget accounts without searches in the last day, so the map does not grow forever.
      if (hits.size > 5000) for (const [id, list] of hits) if (!list.some((at) => t - at < DAY)) hits.delete(id)
      return true
    },
  }
}

/**
 * Lets requests through one after another with at least `gapMs` in between. A caller that
 * would have to wait longer than `maxWaitMs` gets false at once (the server is busy).
 */
export function createGate(gapMs = 1100, maxWaitMs = 5000, now: () => number = Date.now, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))) {
  let nextFree = 0
  return async function pass(): Promise<boolean> {
    const t = now()
    const start = Math.max(t, nextFree)
    if (start - t > maxWaitMs) return false
    nextFree = start + gapMs
    if (start > t) await wait(start - t)
    return true
  }
}

/** Answers per address for a day (also "not found"), at most `max` addresses. */
export function createAnswerCache<T>(max = 1000, ttlMs = DAY, now: () => number = Date.now) {
  const store = new Map<string, { value: T; until: number }>()
  return {
    get(key: string): T | undefined {
      const entry = store.get(key)
      if (!entry) return undefined
      if (entry.until <= now()) {
        store.delete(key)
        return undefined
      }
      return entry.value
    },
    set(key: string, value: T) {
      store.delete(key)
      store.set(key, { value, until: now() + ttlMs })
      // Oldest first out
      while (store.size > max) store.delete(store.keys().next().value as string)
    },
  }
}

/** Same address in other spelling (case, spaces) → same key. */
export function addressKey(a: { street: string; houseNumber: string; postalCode: string; city: string }): string {
  return [a.street, a.houseNumber, a.postalCode, a.city].map((p) => p.trim().toLowerCase().replace(/\s+/g, ' ')).join('|')
}
