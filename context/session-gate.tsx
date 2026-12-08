'use client'

import { restoreSession } from '@/service/session.service'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { useUserContext } from './user.context'

export function SessionGate({ children }: { children: React.ReactNode }) {
  const { user, setUser } = useUserContext()
  const router = useRouter()
  const hadUser = useRef(false)

  useEffect(() => {
    if (user) {
      hadUser.current = true
      return
    }

    if (hadUser.current) {
      router.replace('/login')
      return
    }

    let cancelled = false

    restoreSession()
      .then((profile) => {
        if (!cancelled) setUser(profile)
      })
      .catch(() => {
        if (!cancelled) router.replace('/login')
      })

    return () => {
      cancelled = true
    }
  }, [user, setUser, router])

  if (!user) {
    return null
  }

  return <>{children}</>
}
