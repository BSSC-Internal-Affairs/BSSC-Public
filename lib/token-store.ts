// Access token disimpen di memori doang, sengaja bukan di localStorage —
// localStorage kebaca sama script apapun kalau kena XSS.
//
// Konsekuensinya token ini ilang tiap hard refresh. Yang selamat itu cookie
// HttpOnly bssc_refresh, dan interceptor di lib/utils.ts yang nuker cookie itu
// jadi access token baru lewat /api/auth/refresh.
let accessToken: string | null = null

export function setAccessToken(token: string | null) {
  accessToken = token
}

export function getAccessToken() {
  return accessToken
}
