'use client'

import { SessionUser } from '@/model/user'
import { createContext, useContext, useMemo, useState } from 'react'

type UserContextValue = {
  user: SessionUser | null
  setUser: (user: SessionUser | null) => void
}

const UserContext = createContext<UserContextValue | null>(null)

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null)

  const value = useMemo(() => ({ user, setUser }), [user])

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}

export function useUserContext() {
  const ctx = useContext(UserContext)
  if (!ctx) {
    throw new Error('useUserContext must be used inside UserProvider')
  }
  return ctx
}

export function useUser() {
  const { user } = useUserContext()
  if (!user) {
    throw new Error(
      'useUser dipanggil pas profil belum kepasang di context. Bungkus komponennya ' +
        'di dalem SessionGate, atau pake useUserContext() kalau emang perlu handle user null.'
    )
  }
  return user
}
