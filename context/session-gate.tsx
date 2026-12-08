'use client'

import { UserProfile } from '@/model/user'
import { useEffect } from 'react'
import { useUserContext } from './user.context'

// Jembatan dari server component ke context: layout-nya server component, jadi dia
// ngga bisa manggil setUser sendiri.
//
// Sekalian nahan children sampe user-nya bener-bener kepasang. Ini bagian yang
// penting: effect jalannya abis commit, jadi kalau children-nya ngga ditahan,
// Sidebar udah kadung manggil useUser() pas context masih null di render pertama
// dan langsung throw — persis error yang mau dibenerin.
export function SessionGate({
  user,
  children,
}: {
  user: UserProfile
  children: React.ReactNode
}) {
  const { user: current, setUser } = useUserContext()

  useEffect(() => {
    // Cuman ngisi kalau context-nya masih kosong — hard refresh atau buka URL
    // langsung. Kalau dateng dari /login, profil asli dari API udah kepasang dan
    // ngga boleh ketiban getCurrentUser() yang masih mock.
    if (!current) {
      setUser(user)
    }
  }, [user, current, setUser])

  // Cuman kelewat satu frame pas hard refresh; abis itu context-nya keisi.
  if (!current) {
    return null
  }

  return <>{children}</>
}
