const PREFIX = "cc:";
export const MAX_ENTRIES = 20;

type Entry = { t: number; v: unknown };

const store = (): Storage | null => {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
};

const keyOf = (kind: string, id: string, version: string | number) => `${PREFIX}${kind}:${id}:${version}`;

function entries(s: Storage): { key: string; t: number }[] {
  const out: { key: string; t: number }[] = [];
  for (let i = 0; i < s.length; i++) {
    const key = s.key(i);
    if (!key?.startsWith(PREFIX)) continue;
    let t = 0;
    try {
      t = (JSON.parse(s.getItem(key) ?? "null") as Entry | null)?.t ?? 0;
    } catch {}
    out.push({ key, t });
  }
  return out.sort((a, b) => a.t - b.t);
}

export function readCache<T>(kind: string, id: string, version: string | number): T | null {
  const s = store();
  if (!s) return null;
  try {
    const entry = JSON.parse(s.getItem(keyOf(kind, id, version)) ?? "null") as Entry | null;
    return entry ? (entry.v as T) : null;
  } catch {
    return null;
  }
}

export function writeCache(kind: string, id: string, version: string | number, value: unknown): void {
  const s = store();
  if (!s) return;
  const key = keyOf(kind, id, version);
  const raw = JSON.stringify({ t: Date.now(), v: value } satisfies Entry);
  try {
    s.removeItem(key);
    const old = entries(s);
    for (const e of old.slice(0, Math.max(0, old.length - MAX_ENTRIES + 1))) s.removeItem(e.key);
    for (;;) {
      try {
        s.setItem(key, raw);
        return;
      } catch (error) {
        const oldest = entries(s)[0];
        if (!oldest) throw error;
        s.removeItem(oldest.key);
      }
    }
  } catch {
  }
}

export function clearContentCache(): void {
  const s = store();
  if (!s) return;
  try {
    for (const e of entries(s)) s.removeItem(e.key);
  } catch {}
}
