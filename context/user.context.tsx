'use client'

import { UserProfile } from '@/model/user'
import { createContext, useContext, useMemo, useState } from 'react'

type UserContextValue = {
  user: UserProfile | null
  setUser: (user: UserProfile | null) => void
}

const UserContext = createContext<UserContextValue | null>(null)

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)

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

// Beda sama useUserContext: yang ini mastiin profilnya udah keisi, bukan cuman
// provider-nya udah kepasang. Provider-nya emang selalu ada (di (session)/layout),
// tapi isinya null sampe SessionGate atau halaman login yang ngisi.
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
