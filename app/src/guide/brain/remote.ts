/**
 * Optional AI brain. Checked answers come first and never leave the browser:
 * refusals, checked facts, verified Q&A and page openings are answered on the
 * device. Only a question the site has no checked answer for goes to the guide
 * API (see /guide-api), and only once the visitor has seen the notice and
 * chosen "Ask Google's AI". The endpoint URL is public configuration, not a
 * secret: VITE_GUIDE_API_URL. If the AI is slow, blocked, over its limit or has
 * nothing it can check, the visitor gets the site's own honest answer, with
 * useful links.
 */
import type { AiChoice, Brain, GuideReply, Turn } from "./types";
import type { Reply } from "../lang";
import { answerLocally, toSpeech } from "./local";

export const GUIDE_API_URL = ((import.meta.env.VITE_GUIDE_API_URL as string | undefined) ?? "").trim();
const TIMEOUT_MS = 12_000;
/** After the endpoint says the AI is over its limit, stop asking it for a while. */
const PAUSE_MS = 10 * 60_000;

/** Only same-shaped, size-bounded replies from the API are accepted. */
export function parseRemote(data: unknown, r: Reply): GuideReply | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  if (typeof d.text !== "string" || !d.text.trim() || d.text.length > 4000) return null;
  const kind = d.kind === "refused" || d.kind === "none" ? d.kind : "answer";
  const links = Array.isArray(d.links)
    ? d.links.filter((l): l is { label: string; to: string } => !!l && typeof (l as { label?: unknown }).label === "string" && typeof (l as { to?: unknown }).to === "string" && /^\/[a-z0-9/#?=&-]*$/i.test((l as { to: string }).to)).slice(0, 4).map(({ label, to }) => ({ label, to })) // an AI answer can't make its links into buttons
    : [];
  return { text: d.text, speech: toSpeech(d.text), lang: r, kind, links, source: "remote" };
}

export function remoteBrain(url = GUIDE_API_URL): Brain {
  let pausedUntil = 0;
  return {
    name: "remote",
    async answer({ text, reply: r, history, topic, ai = "ask" }: { text: string; reply: Reply; history: Turn[]; topic?: string; ai?: AiChoice }, signal?: AbortSignal) {
      // 1. checked answers
      const local = answerLocally(text, r, topic);
      if (local.kind === "answer" || local.kind === "refused" || local.navigate) return local;
      // the visitor has not seen the notice yet, or chose checked answers only
      if (ai !== "on") return ai === "ask" ? { ...local, aiOffer: true } : local;
      if (Date.now() < pausedUntil) return { ...local, fellBack: true };
      // 2. the AI: grounded in the knowledge pack, its answer filtered on the server
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
      const onAbort = () => ctl.abort();
      signal?.addEventListener("abort", onAbort, { once: true });
      try {
        const res = await fetch(url, {
          method: "POST", headers: { "content-type": "application/json" }, signal: ctl.signal,
          body: JSON.stringify({
            message: text.slice(0, 500), lang: r,
            history: history.slice(-6).map((t) => ({ role: t.role === "visitor" ? "user" : "guide", text: t.text.slice(0, 600) })),
          }),
        });
        if (res.status === 429) pausedUntil = Date.now() + PAUSE_MS;
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const parsed = parseRemote(await res.json(), r);
        if (!parsed) throw new Error("bad response");
        // 3. nothing the AI could check: the site's honest "I don't know", with useful links
        if (parsed.kind !== "answer") return local;
        return { ...parsed, next: local.next };
      } catch (e) {
        if (signal?.aborted) throw e;
        return { ...local, fellBack: true };
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener("abort", onAbort);
      }
    },
  };
}
