import { api } from '@/lib/utils'
import { setAccessToken } from '@/lib/token-store'
import { UserProfile, UserRegister } from '@/model/user'

// MOCK — masih data hardcode, belum nyentuh backend sama sekali.
// Belum bisa dibikin beneran dari server component: access token-nya nginep di
// memori browser, dan cookie yang kebaca server cuman bssc_refresh yang
// path-nya /api/auth. Buat bikin ini beneran, gateway butuh endpoint semacam
// GET /api/auth/me yang baca user id dari klaim token.
//
// Nilainya sengaja pake string tampilan yang sama persis kayak lib/permission.ts
// (dan baris seeder di backend) — kalau ngga, filter route di Sidebar ngga bakal
// ada yang nyangkut.
export async function getCurrentUser(): Promise<UserProfile | null> {
  return {
    userid: '12345',
    fullname: 'john doe', // This should be fetched from the session or database
    role: 'Manager',       // Advisor | Excom | Manager | Senior | Staff
    division: 'Internal Affairs',    // Internal Affairs | External Affairs | Self Development
    subdivision: '', // Optional, only for some divisions
    isActive: true,
    title: 'IT Support Specialist',
    email: 'johndoe@example.com',
  }
}

// Gateway balikin { accessToken, expiresIn, user }. Refresh token-nya ngga ikut
// di body — dia dikirim sebagai cookie HttpOnly bssc_refresh.
export async function login(email: string, password: string): Promise<UserProfile> {
  const res = await api.post('/api/auth/login', { email, password })

  setAccessToken(res.data.accessToken)

  const profile = res.data.user

  const user: UserProfile = {
    userid: profile.userid,
    fullname: profile.fullname,
    role: profile.role,
    division: profile.division,
    subdivision: profile.subdivision,
    isActive: profile.isActive,
    // Gateway belum ngirim title — kolomnya emang belum ada di domain.Users.
    // Di-default ke '' biar UserProfile tetep utuh, soalnya moderation UI-nya
    // manggil .trim() di field ini.
    title: profile.title ?? '',
    email: profile.email
  }
  console.log('Logged in user:', user)
  return user
}

export async function hello() {
  const res = await api.post('/api/auth/hello')
  console.log(res.data)
}

export async function registerAuth(newUser: UserRegister): Promise<UserProfile> {
  // Simulate API call to register user
  console.log('Registering user with data:', newUser);
  const response = await api.post('/api/auth/register', newUser)
  console.log(response.data)
  return response.data
}