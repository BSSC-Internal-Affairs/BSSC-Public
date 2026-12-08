'use client'

import { hasPermission, PermissionKey } from '@/lib/permission'
import { useUser } from '@/context/user.context'

type CanProps = {
  permission: PermissionKey
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function Can({ permission, children, fallback = null }: CanProps) {
  const user = useUser()
  return <>{hasPermission(user, permission) ? children : fallback}</>
}
