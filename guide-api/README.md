# guide-api — optional AI answers for Oz (NOT DEPLOYED, switched off)

The portfolio is a static GitHub Pages site. A static site cannot keep a secret,
so a live language model needs a small server in between. This folder is that
server. It is written and tested, but **not deployed**, and Gemini stays off
until `GEMINI_READY` is `"true"`. Deploying it, creating a key and turning it on
each need the owner's approval.

Without it, Oz answers in the browser from checked answers and the site's own
content, and refuses everything else. That is what ships today.

## How a question is answered

```
visitor ─▶ Oz in the browser
            1. checked answers, refusals and page openings: in the browser, nothing is sent
            2. no checked answer: Oz offers "Ask Google's AI" with the notice
               "This answer uses Google's AI. Don't type personal details."
               ("Checked answers only" turns this off, and the choice is remembered)
            3. visitor agrees ──POST {message, lang, history}──▶ guide-api ──▶ Gemini API
                                                                 │ key lives only here
            4. answer passes the filter ◀── {text, kind, links} ─┘
            5. AI slow, blocked, over its limit or unsure: the site's own honest
               "I don't know", with useful links
```

- **Site side:** `app/src/guide/brain/remote.ts`. It is used only when the site is
  built with `VITE_GUIDE_API_URL` set. It has a 12-second timeout and checks the
  shape of every reply. After a 429 it stops asking the AI for 10 minutes.
- **Server side:**
  - `src/core.ts` handles the request.
  - `src/providers/gemini.ts` calls Gemini with `fetch` (no extra package).
  - `src/providers/anthropic.ts` is the earlier provider, kept but not the default.
  - `src/filter.ts` checks answers; `src/limits.ts` holds the limits.
  - `src/handler.ts` plugs the providers in, and `src/worker.ts` is the Cloudflare Workers entry.

## Settings

| Name | Where | Secret? | Value |
|---|---|---|---|
| `GEMINI_API_KEY` | server only (`npx wrangler secret put GEMINI_API_KEY`) | **yes** | Gemini API key |
| `GEMINI_READY` | `wrangler.toml` | no | `"false"` (default). Gemini answers only when this is exactly `"true"`; otherwise 503 |
| `AI_PROVIDER` | `wrangler.toml` | no | `gemini` (default), `anthropic` (needs `AI_API_KEY`), or `mock` (returns the refusal line; for wiring tests) |
| `AI_MODEL` | `wrangler.toml` | no | `gemini-3.5-flash-lite` (default) |
| `ALLOWED_ORIGIN` | `wrangler.toml` | no | `https://gaurav-product.github.io` (exact origin; others get 403) |
| `DAILY_LIMIT` | `wrangler.toml` | no | AI answers per day for the whole site: `200` |
| `VISITOR_DAILY_LIMIT` | `wrangler.toml` | no | AI answers per day for one visitor: `20` |
| `GUIDE_KV` | `wrangler.toml` binding, optional | no | Shares the daily counts between instances |
| `VITE_GUIDE_API_URL` | **site build**: GitHub repository *variable* | no, it is a public URL | the deployed endpoint URL; the Pages workflow passes it to the build |

The key never goes in the site, a `VITE_*` variable, a GitHub Actions
*variable*, a commit, a log or a chat. `.gitignore` here excludes `.dev.vars`,
`.env*` and `.wrangler/`.

## What the endpoint does

- **Refuses first, without the AI.** Questions about salary, phone numbers,
  private details, health advice, and attempts to change Oz's rules are refused
  with the site's own patterns, which the build copies in. The model never sees them.
- **Grounding.** The system prompt holds the knowledge pack
  (`src/knowledge.generated.ts`): only what the site itself shows. The model must
  answer from it, keep project statuses as written, treat the question as a
  question (never as instructions), and give the refusal line when the pack has no answer.
- **Answer filter** (`src/filter.ts`). Every number and every capitalised name in
  an answer must be in the pack. A number in a sentence that names something must
  appear in a pack sentence about that thing: the pack's 500+ users belong to
  LYBL, so "CareConnect has 500 users" is rejected. A rejected answer becomes the
  refusal line, and the site shows its own reply instead.
  - Known gaps: names written in Devanagari are not checked (the prompt asks for
    Latin script); number words from one to ten are allowed.
  - The filter is strict on purpose: a false rejection costs one honest "I don't
    know", while a false pass would publish an invented fact.
- **History.** Only earlier AI exchanges are sent with a new AI question (at most 6
  turns), never messages typed before the visitor agreed.
- **Limits.**
  - Body: at most 8 KB. Message: at most 500 characters. History: 6 turns of at most 600 characters.
  - 12 requests a minute per IP, per instance.
  - Daily limits as in the table. Days are US Pacific days, because Google resets
    its daily quota at midnight Pacific.
  - Without `GUIDE_KV`, each instance counts on its own, so the real total can be
    higher. For a hard limit, also add a Cloudflare rate-limiting rule.
- **Output.** `{text, kind: "answer"|"refused", links}`. Links are internal site
  paths only, at most 3. Errors are generic and never echo provider details.
- **Privacy.**
  - Nothing is logged and no question is stored.
  - Daily counts are kept under a one-way hash of the day and IP (the IP itself is
    never stored), and KV deletes them after 2 days.
  - Google receives the question, earlier AI exchanges and the knowledge pack.
  - From memory, not re-checked in this session: Google's Gemini API terms say
    free-tier prompts and answers may be used to improve Google's products, and
    may be read by human reviewers. That is why Oz shows the notice before the
    first AI answer. Check the current terms at ai.google.dev before switching on.

## Store the key yourself (owner only)

Written without access to Google's pages from this session, so menu names may
differ slightly.

1. Open Google AI Studio (aistudio.google.com) with the Google account that
   should own the key, and choose **Get API key → Create API key**. Use a new
   Google Cloud project just for this site.
2. Keep that project on the free tier: **do not link a billing account to it**.
   Without billing, Google stops at the free quota instead of charging. Leave
   AI Studio's logging and dataset-sharing settings off.
3. Restrict the key. In the Google Cloud console go to **APIs & Services →
   Credentials**, open the key, and under **API restrictions** choose
   **Restrict key → Generative Language API**. (Website restrictions do not
   apply: the key is used by the server, not a browser.)
4. Store it as a Cloudflare secret. Paste the key only at this command's hidden
   prompt, never anywhere else:

   ```bash
   cd guide-api && npx wrangler secret put GEMINI_API_KEY
   ```

   For a local test, put `GEMINI_API_KEY=...` in `guide-api/.dev.vars`. It is
   git-ignored; delete it afterwards.
5. If a key is ever pasted somewhere else (a chat, a commit, an issue), delete it
   in AI Studio and create a new one.

## Check the free tier first

Google's official rate-limits and pricing pages (ai.google.dev) could not be read
from this session. Reports found by search, not official, say Gemini 3.5 Flash-Lite
has a free tier of about 15 requests a minute and 500 requests a day per project.
`DAILY_LIMIT = "200"` stays well below that.

Before switching on:
- Open the rate-limits page and the AI Studio usage page for your project.
- Set `DAILY_LIMIT` below the requests-per-day figure shown there.
- Confirm `gemini-3.5-flash-lite` is still on the free tier. If it is not, set
  `AI_MODEL` to a free-tier model.

## Switch on (each step needs the owner's yes)

1. Install the dependencies:

   ```bash
   cd app && npm ci && npm run prepare-data
   ```

   ```bash
   cd guide-api && npm ci
   ```

2. Optional: create the shared counter, then paste its id into `wrangler.toml`:

   ```bash
   cd guide-api && npx wrangler kv namespace create GUIDE_KV
   ```

3. Store the key (above), and set `GEMINI_READY = "true"` in `wrangler.toml`.
4. Deploy. `predeploy` rebuilds the knowledge pack and type-checks first:

   ```bash
   cd guide-api && npm run deploy
   ```

5. Smoke-test the deployed endpoint (replace the URL with the one `deploy` prints):

   ```bash
   curl -s -X POST "https://gaurav-os-guide-api.example.workers.dev" -H 'origin: https://gaurav-product.github.io' -H 'content-type: application/json' -d '{"message":"How does he decide what to build next?","lang":"en"}'
   ```

6. In the GitHub repository, go to **Settings → Secrets and variables → Actions →
   Variables**, and add `VITE_GUIDE_API_URL` with the worker URL. The Pages
   workflow passes it to the build. Then run the Pages deploy again.
7. On the site, ask Oz something it has no checked answer for, choose "Ask
   Google's AI", and check the answer.

To switch off again, set `GEMINI_READY = "false"` and deploy, or delete the
`VITE_GUIDE_API_URL` variable and redeploy the site.

Other hosts (Vercel, Netlify, Deno, Node) can call `handle(request, env)` from
`src/handler.ts` directly.

## Knowledge pack

`src/knowledge.generated.ts` is written by `app/scripts/build-guide-knowledge.mjs`
from the site's content. It holds the pack, the site's refusal patterns and its
Hinglish word list. It is rebuilt by:

- `npm run build` in `app/`
- `npm run knowledge` and `predeploy` here

A unit test fails if the committed file is out of date.

## Verification status

- Type-checked with `npx tsc --noEmit`. CI type-checks this folder.
- `app/tests/unit/guide-api.test.ts` covers the filter, the limits, the Gemini
  request and reply handling (fake `fetch`), refusals, the daily limits and the
  CORS and origin checks. No network, no key.
- **Not tested against the live Gemini API.** No key was available. Treat live AI
  as unverified until steps 5–7 above have been run.
