import type { Account } from './store'

export interface AuthIdentity { id: string; email?: string }

export interface AuthSource {
  currentUser(identity?: AuthIdentity): Promise<Account | null>
  subscribeAuth(listener: (event: string, identity: AuthIdentity | null) => void): () => void
  signOut(): Promise<void>
}

export interface AuthSnapshot {
  status: 'checking' | 'signed-out' | 'signed-in'
  user: Account | null
  error: string | null
}

/** One fail-closed boundary. Stale profile requests cannot restore a signed-out user. */
export function createAuthSession(source: AuthSource, onSignedIn: () => void) {
  let snapshot: AuthSnapshot = { status: 'checking', user: null, error: null }
  const listeners = new Set<() => void>()
  let active = false
  let revision = 0
  let lastUserId: string | null = null
  let blocked = false
  let signingOut = false
  let pending: ReturnType<typeof setTimeout> | undefined
  let lookupId: string | null = null
  let sawAuthEvent = false
  const publish = (next: AuthSnapshot) => {
    snapshot = next
    listeners.forEach(listener => listener())
  }
  const cancel = () => {
    revision++
    clearTimeout(pending)
    pending = undefined
    lookupId = null
  }
  const refresh = async (identity?: AuthIdentity, keepCurrent = false) => {
    if (blocked || signingOut) return
    cancel()
    const request = revision
    lookupId = identity?.id ?? lastUserId
    if (!keepCurrent) publish({ status: 'checking', user: null, error: null })
    try {
      const user = await source.currentUser(identity)
      if (!active || request !== revision) return
      if (user && user.id !== lastUserId) onSignedIn()
      lastUserId = user?.id ?? null
      publish({ status: user ? 'signed-in' : 'signed-out', user, error: null })
    } catch {
      if (!active || request !== revision) return
      lastUserId = null
      publish({ status: 'signed-out', user: null, error: 'Could not check your session. Please try signing in again.' })
    } finally {
      if (request === revision) lookupId = null
    }
  }
  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener) } },
    refresh() { blocked = false; return refresh() },
    authenticated() {
      const needsRefresh = blocked || (!lookupId && snapshot.status !== 'signed-in')
      blocked = false
      return needsRefresh ? refresh() : Promise.resolve()
    },
    start() {
      active = true
      sawAuthEvent = false
      const unsubscribe = source.subscribeAuth((event, identity) => {
        if (!active || (identity && blocked)) return
        if (event === 'INITIAL_SESSION' && sawAuthEvent) return
        sawAuthEvent = true
        if (!identity) {
          cancel()
          lastUserId = null
          publish({ status: 'signed-out', user: null, error: null })
          return
        }
        const sameUser = snapshot.status === 'signed-in' && snapshot.user?.id === identity.id
        // Token refresh is not a reason to fetch the same profile again.
        if (sameUser && event === 'TOKEN_REFRESHED') return
        // Supabase can emit SIGNED_IN and INITIAL_SESSION for the same startup.
        if (lookupId === identity.id) return
        cancel()
        lookupId = identity.id
        // Supabase auth callbacks must stay synchronous. Query the profile later,
        // outside its internal auth lock. Revalidate an existing account in place.
        if (!sameUser) publish({ status: 'checking', user: null, error: null })
        pending = setTimeout(() => { void refresh(identity, sameUser) }, 0)
      })
      return () => { active = false; cancel(); unsubscribe() }
    },
    async signOut() {
      blocked = true
      signingOut = true
      cancel()
      lastUserId = null
      publish({ status: 'checking', user: null, error: null })
      try {
        await source.signOut()
        if (!active) return
        cancel()
        publish({ status: 'signed-out', user: null, error: null })
      } catch {
        if (!active) return
        cancel()
        publish({ status: 'signed-out', user: null, error: 'Sign out could not finish. Please retry before leaving this device.' })
      } finally { signingOut = false }
    },
  }
}
