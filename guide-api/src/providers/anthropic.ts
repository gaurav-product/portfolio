/**
 * Anthropic provider (the endpoint's original one), moved here unchanged apart
 * from returning a ProviderResult. Requests carry `fallbacks: "default"` with
 * beta header `server-side-fallback-2026-07-01`: if the model declines on policy
 * grounds, the API re-runs the request on Anthropic's recommended fallback model.
 */
import Anthropic from "@anthropic-ai/sdk";
import type { Provider } from "./types";

export const anthropic: Provider = async ({ system, messages, model, apiKey, signal }) => {
  try {
    const client = new Anthropic({ apiKey, timeout: 20_000, maxRetries: 1 });
    const res = await client.beta.messages.create({
      model,
      max_tokens: 1024,
      system,
      messages,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    }, { signal });
    if (res.stop_reason === "refusal") return { ok: false, reason: "blocked" };
    const text = res.content.map((c) => (c.type === "text" ? c.text : "")).join("").trim();
    return text ? { ok: true, text } : { ok: false, reason: "unavailable" };
  } catch (e) {
    const status = (e as { status?: number }).status;
    if (status === 429) return { ok: false, reason: "quota" };
    if (status === 400 || status === 401 || status === 403 || status === 404) return { ok: false, reason: "config" };
    return { ok: false, reason: "unavailable" };
  }
};
