/** What every AI provider takes and returns. Providers never see the visitor's IP or anything but the question. */
export interface ChatMessage { role: "user" | "assistant"; content: string }

/** Why a provider gave no answer. The endpoint turns each into a safe, generic response. */
export type NoAnswer = "quota" | "blocked" | "truncated" | "unavailable" | "config";
export type ProviderResult = { ok: true; text: string } | { ok: false; reason: NoAnswer };

export interface ProviderInput { system: string; messages: ChatMessage[]; model: string; apiKey: string; signal: AbortSignal }
export type Provider = (input: ProviderInput) => Promise<ProviderResult>;

/** The model is a setting (AI_MODEL); these are the defaults. */
export const DEFAULT_MODEL = { gemini: "gemini-3.5-flash-lite", anthropic: "claude-opus-5-5" } as const;
