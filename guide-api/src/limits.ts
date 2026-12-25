/**
 * Limits for the AI endpoint.
 * - Per visitor: 12 requests a minute (in memory, per instance), and a daily
 *   number of AI answers (VISITOR_DAILY_LIMIT).
 * - Site-wide: a daily number of AI answers (DAILY_LIMIT), set below the
 *   Gemini project's free-tier requests per day.
 * Days run on US Pacific time, when Google resets daily quotas. With the
 * optional GUIDE_KV namespace the daily counts are shared by every instance,
 * approximately (KV is eventually consistent, so keep a margin below the real
 * quota); without it each instance counts on its own. Google's quota stays the
 * hard stop: past it Google answers 429, and the site falls back to its
 * checked answers. Only counts are stored, under a one-way hash, for two days.
 */
export interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

const minute = new Map<string, number[]>();
/** True when this visitor has sent more than `limit` requests in the last minute. */
export function minuteLimited(ip: string, limit: number, now = Date.now()): boolean {
  const list = (minute.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  minute.set(ip, list);
  if (minute.size > 5000) minute.clear();
  return list.length > limit;
}

const pacific = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" });
/** The date in US Pacific time, as YYYY-MM-DD. */
export const pacificDay = (now = Date.now()) => pacific.format(now);

let memoryDay = "";
const memory = new Map<string, number>();

/** Counts one AI answer against `key` for `day`. Returns false, counting nothing, once `limit` is reached. */
export async function takeDaily(kv: KV | undefined, key: string, limit: number, day: string): Promise<boolean> {
  if (limit <= 0) return false;
  if (kv) {
    try {
      const n = Number(await kv.get(key)) || 0;
      if (n >= limit) return false;
      await kv.put(key, String(n + 1), { expirationTtl: 2 * 86_400 });
      return true;
    } catch { /* KV unavailable: count in memory instead */ }
  }
  if (memoryDay !== day) { memory.clear(); memoryDay = day; }
  const n = memory.get(key) ?? 0;
  if (n >= limit) return false;
  memory.set(key, n + 1);
  return true;
}

/** A one-way hash of the visitor's IP and the day: counter keys never hold the IP, and cannot be linked across days. */
export async function visitorKey(ip: string, day: string): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${day}|${ip}`)));
  return [...h.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
