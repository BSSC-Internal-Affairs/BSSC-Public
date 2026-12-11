import { api, refreshAccessToken } from '@/lib/utils'
import { setAccessToken } from '@/lib/token-store'
import { clearShared } from '@/lib/shared-fetch'
import { SessionUser } from '@/model/user'
import { getMyProfile } from '@/service/auth.service'

export async function restoreSession(): Promise<SessionUser> {
  await refreshAccessToken()
  return getMyProfile()
}

export async function logout(): Promise<void> {
  await api.post('/api/auth/logout').catch(() => undefined)
  setAccessToken(null)
  clearShared()
}
