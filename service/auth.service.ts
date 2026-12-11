import { api } from '@/lib/utils'
import { clearShared } from '@/lib/shared-fetch'
import { setAccessToken } from '@/lib/token-store'
import { SessionUser } from '@/model/user'

export async function login(email: string, password: string): Promise<SessionUser> {
  const res = await api.post('/api/auth/login', { email, password })
  clearShared()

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
    roleId: typeof profile.roleId === 'number' ? profile.roleId : undefined,
    extraRoles: Array.isArray(profile.extraRoles) ? profile.extraRoles : [],
    permissions: Array.isArray(profile.permissions) ? profile.permissions : [],
    birthDate: profile.birthDate ?? '',
    phone: profile.phone ?? '',
  }
}

// Members fill in their own date of birth (YYYY-MM-DD, or '' to clear) and phone.
export async function updateOwnProfile(input: { birthDate: string; phone: string }): Promise<{ birthDate: string; phone: string }> {
  const res = await api.put('/api/user/me/profile', input)
  return { birthDate: res.data.birthDate ?? '', phone: res.data.phone ?? '' }
}

// Forgot-password flow: request-otp -> submit-otp (returns a reset token) -> reset-password.
export async function requestOtp(email: string): Promise<void> {
  await api.post('/api/auth/request-otp', { email })
}

export async function submitOtp(email: string, otp: string): Promise<string> {
  const res = await api.post('/api/auth/submit-otp', { email, otp })
  return res.data.resetToken as string
}

export async function resetPassword(resetToken: string, newPassword: string): Promise<void> {
  await api.post('/api/auth/reset-password', { reset_token: resetToken, new_password: newPassword })
}

export async function updatePassword(oldPassword: string, newPassword: string): Promise<void> {
  await api.post('/api/auth/update-password', { old_password: oldPassword, new_password: newPassword })
}
