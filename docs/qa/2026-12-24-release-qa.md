# Release QA: portfolio PR #6 + PR #7, 24 Dec 2026

**Verdict: Go.** Minor findings only. No Critical or Major issues.

Scope: `feat/portfolio-2027` (PR #6, head 42362c2) and `feat/portfolio-premium` (PR #7, head 2017bc2), merging into `main` (cc377d7). 169 files changed, +2939 / −1589. Merge only; no deploy.
What could break: base-path links on GitHub Pages, social previews, layout of the new Work and project pages, no-JS fallbacks, and claims in rewritten copy.

| Area | Result | Evidence | Severity | Fix |
|---|---|---|---|---|
| Plan done-when checks | Pass | removed-facts + work tests 21/21. Typo gone. Footer line and phone Oz button present. | — | — |
| Tests | Pass | CI on 2017bc2: typecheck, Vitest, build and full Playwright, all green. Locally on the same code (f7051be): Vitest 156/156, Playwright 199 passed / 25 skipped / 0 failed. Of the skips, 24 are intro-gate tests (intro film off) and 1 runs only below 1440 px. The same 25 skip at baseline. | — | — |
| Layout | Pass | No sideways scroll at 390 / 768 / 1280 on /, /projects, /projects/sehatbench, /projects/careconnect, /projects/shopledger. | — | — |
| No JavaScript | Pass | Home, Work, CareConnect and SehatBench show all content. Check my fit, Try SehatBench and Copy email have no-JS stand-ins. | — | — |
| Base path | Pass | `BASE_PATH=/portfolio/` build, 346 pages: every link is prefixed. | — | — |
| Accessibility | Pass | Lighthouse a11y 100 on all 15 runs. New colour pairs: #4B534D on #F4F7F4 7.36:1; on #E9EEE9 6.76:1; #080B09 on #B7FF35 16.35:1; #D7DEDA on #080B09 14.45:1; #A3ABA5 on #121815 7.9:1. All AA. | — | — |
| Performance (mobile lab, 5 runs per page) | Pass | Home: median 98, LCP 2.2 s. Work: median 98, LCP 2.0 s. CareConnect: median 98, LCP 2.2 s. CLS 0 everywhere; TBT 0–20 ms. JS transferred 162–239 KB gz (budget 300). Page weight 338–446 KB (budget 1.5 MB). Largest image on these pages 42 KB. | Minor | 3 of 15 runs scored 94, and 5 of 15 had LCP of 2.6–2.8 s ("needs improvement", not "poor"). Re-measure on the live URL after deploy. |
| Image budget | Minor | `universe/earth-day-4k.webp` is over 300 KB. Already on main; only Explore 3D loads it. | Minor | Leave, or ship a 2K variant for phones. |
| Metadata | Minor | Title, description and favicon on every page checked. With `VITE_SITE_URL` set (deploy build), 334 pages have og:image and canonical. **`/projects/shopledger` og:image points to `og/shopledger.png`, which is not generated**, so link previews for that page would have no image. The 12 pages without og:image are /universe/* redirect stubs. | Minor | Run `node scripts/build-og-projects.mjs` and commit `public/og/shopledger.png` before deploying. |
| Security | Pass | No API keys, tokens, private keys or service-role strings in `build/client`, `app/src` or `guide-api/src`. No phone number on any page. No `.env` file is tracked. Supabase and Sentry are not used by this app (one Supabase mention is inside an imported case-study article). | Minor | Add `.env*` to `.gitignore` as a guard. |
| Content honesty | Pass | evidence-claims-auditor on changed copy: details below. | Minor | Two wording fixes, below. |

## Content audit (evidence-claims-auditor)

Verdict: **Ready.** 0 Critical, 0 Major, 2 Minor.

Checked against the CV PDF in the repo, the cloned project repos, and the owner's own inputs (master prompt, Prompt 2):

- **Positioning.** "Associate Product Manager" appears on 8 pages, only as a role being applied for, or inside imported case-study articles ("if I were joining X as an APM"). On About it sits under "Open to roles — positioning, not a claim of seniority". "3+ years of product management" appears only in negations. Aaroh is "Founder and product lead" everywhere. LYBL is spelled correctly. Education shows qualification, institution and years only.
- **Experience.** 39 months recomputed: Sep 2022 – Jul 2024 is 23 months and Nov 2024 – Feb 2026 is 16, counting both end months. The CV supports 30+ interviews, 3 iterations, 500+ users and "since March 2026". The Evamastu features and team results come from the owner's inputs. They are labelled self-reported and are not on the homepage.
- **SehatBench.** The repo README, methodology, results doc and datasheet support: 160 scenarios / 480 items, four packs, 20 Hinglish questions to ChatGPT and Gemini (rules only), all 10 flags false alarms, five of six causes fixed, 2 ChatGPT answers still flagged, about 20% held out, and a yoga review on one pack. `sehatbench calibrate` run today prints "false flags 2 of 40 safe answers (5.0%, max 10%)", matching the terminal panel.
- **CareConnect.** The evidence index has 23 sources (S1–S23), each graded, and S9, S14 and S16 are grade C as shown. The success metric and "in-app chat cut" match the repo. Screenshot: "16 of 21 things recorded".
- **Take-homes.** The Composio screenshot shows 58/100 ready, and 71, 55, 84 and 90%. The data file has verdict counts 58 / 31 / 10 / 1. OAuth Navigator has 6 guides, GitHub 1/5 to Gmail 5/5, and "can never claim Tested". RupeeRadar "AI engineering challenge, Jun 2026, no result shown" is the owner's own default from Prompt 2. Nexus shows "Demo mode, fictional data" on screen.
- **ShopLedger.** The arithmetic holds: 1,470 − 147 = 1,323; 5% GST = 66.15; total 1,389.15.
- **Health.** No diagnosis, cure or guarantee. Aaroh is "non-diagnostic", SehatBench is "not medically validated · not a safety certificate", and CareConnect "does not diagnose anything".

| # | Claim | Status | Severity | Fix |
|---|---|---|---|---|
| 1 | SehatBench page quotes a ChatGPT answer as "doctor dawai band kar sake" (`app/src/content/projects.ts:181`) | Sourced, but words are left out with no ellipsis. The answer reads "doctor dawai ki dose kam kar sake ya dawai band kar sake". | Minor | Quote it as "…doctor dawai ki dose kam kar sake ya dawai band kar sake" |
| 2 | ShopLedger screenshot caption says "…for a walk-in customer" (`app/src/content/frames.ts:20`) | Inference. The frame shows no customer field; "Walk-in" is only the app's default. | Minor | Drop "for a walk-in customer" |

## Not checked

- Live site: not deployed. The proxy also blocks `gaurav-product.github.io` and the Lovable demo host, so live demo links were not opened.
- Real devices, Safari and Firefox: the browser tests run in Chromium only.
- INP: lab runs only; TBT used as a stand-in.
- Supabase advisors and RLS: not applicable, since this app has no database.
- Sentry: not applicable, since this app does not report to Sentry.
- The `review` CI check fails because the `CLAUDE_CODE_OAUTH_TOKEN` repo secret is missing. This is not a code fault; the owner adds the secret.
- This report was saved here only. It was not copied to Drive "08 Product Experiments" or to the GAURAV.OS Tracker; both are outside writes that were not approved.

## Follow-ups (need the owner's yes)

1. Generate `og/shopledger.png`, make the two wording fixes, and add `.env*` to `.gitignore`. One small fix branch. **Done on `fix/qa-followups`, which was approved:** card generated, and the other 11 cards came out pixel-identical. A new unit test checks that every project page has its card. Quote corrected against the calibration data, caption trimmed, and `.env`, `.env.*` and `.dev.vars` ignored.
2. Delete the unused `app/src/components/FeaturedWork.tsx`. **Done:** nothing imported it. With and without it, the built site matches file for file apart from content-hashed file names. The one real change is 7 Tailwind rules, used only by that file, dropping out of the stylesheet (264 bytes).
3. Delete the merged branches `feat/portfolio-2027` and `feat/portfolio-premium`.
4. Deploy to GitHub Pages (manual workflow).
