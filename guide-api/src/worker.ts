// Cloudflare Workers entry. Secrets: `npx wrangler secret put GEMINI_API_KEY` (AI_API_KEY for the anthropic provider).
import { handle, type Env } from "./handler";
export default { fetch: (req: Request, env: Env) => handle(req, env) };
