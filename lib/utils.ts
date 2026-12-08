import axios, { AxiosError, AxiosRequestConfig } from "axios"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { getAccessToken, setAccessToken } from "./token-store"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// withCredentials wajib: refresh token dikirim gateway sebagai cookie HttpOnly,
// dan tanpa flag ini axios ngga bakal ngirim balik cookie itu ke /api/auth/refresh.
// Konsekuensinya origin frontend harus kedaftar di CORS_ALLOWED_ORIGINS-nya
// gateway — "*" ngga boleh dibarengin credentials.
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
})

api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Cuman satu refresh yang boleh jalan dalam satu waktu. Gateway muter refresh
// token-nya sekali pake (GETDEL di session store), jadi kalau ada tiga request
// kena 401 bareng terus masing-masing manggil /refresh sendiri, dua di antaranya
// bakal pegang token mati dan user-nya kelempar logout.
let refreshing: Promise<string> | null = null

function refreshAccessToken(): Promise<string> {
  if (!refreshing) {
    refreshing = api
      .post("/api/auth/refresh")
      .then((res) => {
        const token: string = res.data.accessToken
        setAccessToken(token)
        return token
      })
      .catch((err) => {
        setAccessToken(null)
        throw err
      })
      .finally(() => {
        refreshing = null
      })
  }
  return refreshing
}

// Config-nya ditandain biar satu request cuman di-retry sekali. Tanpa flag ini,
// 401 yang emang gara-gara token dicabut bakal muter terus.
type RetriableConfig = AxiosRequestConfig & { _retried?: boolean }

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined
    const url = config?.url ?? ""

    // /login sama /refresh sengaja dilewat: 401 di situ artinya kredensial atau
    // sesinya emang salah, bukan access token yang kedaluwarsa.
    if (
      error.response?.status !== 401 ||
      !config ||
      config._retried ||
      url.includes("/api/auth/login") ||
      url.includes("/api/auth/refresh")
    ) {
      return Promise.reject(error)
    }

    config._retried = true

    try {
      await refreshAccessToken()
    } catch {
      return Promise.reject(error)
    }

    return api(config)
  }
)

export function passwordStrength(password: string): "weak" | "medium" | "strong" {
  let strength = 0
  if (password.length >= 8) strength++
  if (/[A-Z]/.test(password)) strength++
  if (/[0-9]/.test(password)) strength++
  if (/[^A-Za-z0-9]/.test(password)) strength++

  if (strength <= 1) return "weak"
  else if (strength === 2) return "medium"
  else return "strong"
}

export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}