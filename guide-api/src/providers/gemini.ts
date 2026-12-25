/**
 * Google Gemini, called over REST with fetch: no SDK, so no new package.
 *
 * Field names follow the Gemini API discovery document
 * (generativelanguage.googleapis.com/$discovery/rest?version=v1beta, revision 20261223):
 * request systemInstruction, contents[{ role: "user" | "model", parts[{ text }] }],
 * generationConfig.maxOutputTokens; response candidates[0].content.parts,
 * candidates[0].finishReason, promptFeedback.blockReason.
 *
 * The key travels in the x-goog-api-key header, never in the URL, so it cannot
 * end up in a logged URL. Thinking and temperature are left at the model's
 * defaults, so changing AI_MODEL cannot break the request.
 */
import type { Provider } from "./types";

const API = "https://generativelanguage.googleapis.com/v1beta/models/";

interface GeminiPart { text?: string; thought?: boolean }
interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiPart[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
}

export function geminiProvider(fetcher: typeof fetch = (input, init) => fetch(input, init)): Provider {
  return async ({ system, messages, model, apiKey, signal }) => {
    if (!/^[a-z0-9][a-z0-9.-]{0,80}$/i.test(model)) return { ok: false, reason: "config" };
    let res: Response;
    try {
      res = await fetcher(`${API}${model}:generateContent`, {
        method: "POST",
        signal,
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
          generationConfig: { maxOutputTokens: 800 },
        }),
      });
    } catch {
      return { ok: false, reason: "unavailable" }; // timeout or network
    }
    if (res.status === 429) return { ok: false, reason: "quota" }; // over the project's rate or daily limit
    if ([400, 401, 403, 404].includes(res.status)) return { ok: false, reason: "config" }; // bad key or model name
    if (!res.ok) return { ok: false, reason: "unavailable" };
    let data: GeminiResponse;
    try { data = (await res.json()) as GeminiResponse; } catch { return { ok: false, reason: "unavailable" }; }
    if (data.promptFeedback?.blockReason) return { ok: false, reason: "blocked" };
    const c = data.candidates?.[0];
    if (c?.finishReason === "MAX_TOKENS") return { ok: false, reason: "truncated" }; // a cut-off answer is never shown
    if (c?.finishReason && c.finishReason !== "STOP") return { ok: false, reason: "blocked" }; // SAFETY, RECITATION, OTHER, ...
    const text = (c?.content?.parts ?? []).filter((p) => !p.thought && typeof p.text === "string").map((p) => p.text).join("").trim();
    return text ? { ok: true, text } : { ok: false, reason: "unavailable" };
  };
}

export const gemini = geminiProvider();
