// Several parts of one page often ask for the same thing (the sidebar, a card and the bell all read the design team,
// the calendar and the home page both read the events). `shared` makes them one request: callers that ask while a
// request is running wait for it, and the answer is reused for a few seconds. Any write (POST, PUT, PATCH, DELETE)
// and every login or logout clears everything, so people never see their own change missing.

type Entry = { at: number; value: Promise<unknown> };

const cache = new Map<string, Entry>();
let generation = 0;
const TTL_MS = 5_000;

export function shared<T>(key: string, load: () => Promise<T>, ttlMs = TTL_MS): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as Promise<T>;
  const started = generation;
  const value = load().catch((err) => {
    // A failed request is never reused.
    if (cache.get(key)?.value === value) cache.delete(key);
    throw err;
  });
  cache.set(key, { at: Date.now(), value });
  // A write that happened while this was loading makes the answer stale: do not keep it.
  void value.then(() => { if (generation !== started && cache.get(key)?.value === value) cache.delete(key); }, () => undefined);
  return value;
}

export function clearShared(): void {
  generation++;
  cache.clear();
}
