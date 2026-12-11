import axios, { AxiosError, AxiosRequestConfig } from "axios"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { clearShared } from "./shared-fetch"
import { getAccessToken, setAccessToken } from "./token-store"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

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

// Any write makes the shared GET answers stale (see shared-fetch.ts).
api.interceptors.response.use(
  (res) => {
    if ((res.config.method ?? "get").toLowerCase() !== "get") clearShared()
    return res
  },
  (error: AxiosError) => {
    if ((error.config?.method ?? "get").toLowerCase() !== "get") clearShared()
    return Promise.reject(error)
  }
)

let refreshing: Promise<string> | null = null

export function refreshAccessToken(): Promise<string> {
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

type RetriableConfig = AxiosRequestConfig & { _retried?: boolean }

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined
    const url = config?.url ?? ""

    if (
      error.response?.status !== 401 ||
      !config ||
      config._retried ||
      // Public auth endpoints (login, refresh, OTP, reset) answer 401 for wrong input: never try a refresh for them.
      (url.includes("/api/auth/") && !url.includes("/api/auth/update-password"))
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