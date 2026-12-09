import { isAxiosError } from "axios"

// The API answers errors as { error: "<pesan>" }, already in Indonesian.
export function apiErrorMessage(err: unknown, fallback = "Terjadi kesalahan, coba lagi."): string {
  if (isAxiosError(err)) {
    if (!err.response) return "Tidak dapat terhubung ke server. Periksa koneksi kamu."
    const msg = (err.response.data as { error?: unknown } | undefined)?.error
    if (typeof msg === "string" && msg) return msg
    if (err.response.status === 429) return "Terlalu banyak percobaan, coba lagi sebentar."
  }
  return fallback
}

export function apiErrorStatus(err: unknown): number | undefined {
  return isAxiosError(err) ? err.response?.status : undefined
}
