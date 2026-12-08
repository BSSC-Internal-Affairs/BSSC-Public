import { api } from '@/lib/utils'
import { setAccessToken } from '@/lib/token-store'
import { SessionUser } from '@/model/user'

export async function login(email: string, password: string): Promise<SessionUser> {
  const res = await api.post('/api/auth/login', { email, password })

  setAccessToken(res.data.accessToken)

  try {
    return await getMyProfile()
  } catch (error) {
    setAccessToken(null)
    await api.post('/api/auth/logout').catch(() => undefined)
    throw error
  }
}

export async function getMyProfile(): Promise<SessionUser> {
  const res = await api.get('/api/user/me')
  const profile = res.data

  return {
    userid: profile.userid,
    fullname: profile.fullname,
    role: profile.role,
    division: profile.division,
    subdivision: profile.subdivision,
    isActive: profile.isActive,
    title: profile.title ?? '',
    email: profile.email,
    permissions: Array.isArray(profile.permissions) ? profile.permissions : [],
  }
}
