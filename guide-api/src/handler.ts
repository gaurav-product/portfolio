/**
 * Gaurav.OS guide: the AI endpoint (OPTIONAL, NOT DEPLOYED). The request
 * handling is in core.ts; this file only plugs in the providers. Runs on
 * Cloudflare Workers (worker.ts), and on any host that can call
 * handle(request, env) with web-standard Request and Response (see README).
 */
import { core, type Env } from "./core";
import { gemini } from "./providers/gemini";
import { anthropic } from "./providers/anthropic";

export type { Env };
export const handle = (req: Request, env: Env) => core(req, env, { gemini, anthropic });
