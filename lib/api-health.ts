// Cheap reachability check for the API. "no-cors" makes the request independent of CORS settings:
// the promise resolves for any answer from the server and rejects only on a network/TLS/timeout failure.
export async function pingApi(timeoutMs = 6000): Promise<boolean> {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) return false;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    await fetch(`${base.replace(/\/+$/, "")}/healthz`, { mode: "no-cors", cache: "no-store", signal: ctrl.signal });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export const API_RETRY_MS = 4000;
