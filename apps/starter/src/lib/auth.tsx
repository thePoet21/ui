import { createContext, useContext, useState, type ReactNode } from 'react'
import type { ShellUser } from '@thepoet21/ui'

/**
 * Demo auth kept in sessionStorage. Replace signIn/signOut with your API
 * (Laravel Sanctum, JWT…) — the rest of the app only reads `user`.
 */
interface AuthCtx {
  user: ShellUser | null
  signIn: (email: string) => void
  signOut: () => void
}
const Ctx = createContext<AuthCtx | null>(null)
const KEY = 'starter:user'

function read(): ShellUser | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as ShellUser) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ShellUser | null>(read)
  const signIn = (email: string) => {
    const name = email
      .split('@')[0]
      .split(/[._-]/)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(' ')
    const u = { name: name || 'Demo User', email, role: 'Administrator' }
    try {
      sessionStorage.setItem(KEY, JSON.stringify(u))
    } catch {
      /* private mode: session-only */
    }
    setUser(u)
  }
  const signOut = () => {
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      /* ignore */
    }
    setUser(null)
  }
  return <Ctx.Provider value={{ user, signIn, signOut }}>{children}</Ctx.Provider>
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth outside AuthProvider')
  return c
}
