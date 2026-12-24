# STOP 2: Prompt 2 (premium look, all work shown)

Branch `feat/portfolio-premium`, local only, 12 commits on top of `feat/portfolio-2027` (42362c2, the head of PR #6). Nothing is pushed.

## Before and after

Top of each page, old site on the left, new on the right. Page heights are the full page at that width.

| Sheet | Before | After | Change |
|---|---|---|---|
| [Home, 390](compare-home-390.jpg) | 11,908 px | 12,548 px | 5% taller |
| [Home, 1280](compare-home-1280.jpg) | 8,590 px | 8,704 px | 1% taller |
| [Work, 390](compare-work-390.jpg) | 16,559 px | 7,282 px | **56% shorter** (brief: at least 40%) |
| [Work, 1280](compare-work-1280.jpg) | 10,770 px | 6,209 px | 42% shorter |
| [SehatBench, 390](compare-sehatbench-390.jpg) | 5,275 px | 7,948 px | 51% taller: adds the 60-second version, Try SehatBench and the Evidence panel |
| [SehatBench, 1280](compare-sehatbench-1280.jpg) | 3,495 px | 5,253 px | 50% taller, same reason |

Recording: [motion-1440.mp4](motion-1440.mp4), 25 s at 1440 × 900. It shows the hero note turning into the CareConnect screen, the case files stacking, research turning into a product (pinned), a Work filter (Flip) and the card-to-header transition.

## Checks, with real results

| Check | Result |
|---|---|
| Typecheck (`tsc --noEmit`) | clean |
| Unit tests (Vitest) | 156 / 156 passed, 12 files |
| Browser tests (Playwright, desktop + Pixel 7) | 199 passed, 25 skipped, 0 failed (final build, f7051be). Of the 25 skips, 24 are intro-film tests, skipped because the intro film is switched off; 1 only applies below 1440 px. The same 25 skipped before this branch. |
| Build with `BASE_PATH=/portfolio/` | 346 pages. Every `href` and `src` on all 346 pages starts with `/portfolio/`. This check found one bug, now fixed: Evidence-panel links to the CV were plain `<a href="/cv">` and would have 404'd on GitHub Pages. |
| No sideways scroll | 0 px on Home, Work, CareConnect, SehatBench and ShopLedger at 390, 768 and 1280 |
| JavaScript off | Home, Work, CareConnect, SehatBench: all content visible, nothing waiting on an animation. Check my fit, Try SehatBench and Copy email now have no-JS stand-ins (browser test added). |
| Reduced motion | Every animation is skipped; content shows in its final state (browser tests) |

Lighthouse mobile (slow 4G, 4× CPU), final build served locally with gzip. Median of 5 runs, range in brackets:

| Page | Performance | Accessibility | LCP | CLS |
|---|---|---|---|---|
| Home `/` | 98 (94–98) | 100 | 2.2 s (2.1–2.8) | 0 |
| Work `/projects` | 98 (94–98) | 100 | 2.0 s (2.0–2.7) | 0 |
| CareConnect | 98 (94–98) | 100 | 2.2 s (2.2–2.8) | 0 |

All three medians meet the targets (Performance 95+, Accessibility 100, LCP under 2.5 s, CLS under 0.1). Single runs do not always: 3 of the 15 scored 94, and 5 of the 15 had LCP of 2.6–2.8 s. The variation comes from how long the main thread takes under the 4× CPU slowdown, not from page weight (about 340–450 KB per page). Making every single run pass would mean cutting the site-wide CSS and JavaScript, a separate piece of work.

## What changed

- **Design (Calm)**: hero with the research note turning into the CareConnect screen; four case files; strip of the seven groups; Work page grouped by category with filter and search kept in the URL; project page with the 60-second version, full case study with sticky contents and an Evidence panel. `app/src/components/premium.tsx`, `app/src/routes/home.tsx`, `app/src/routes/projects.tsx`, `app/src/routes/project-detail.tsx`, `app/src/app.css`.
- **Features**: role view (`?role=`), Check my fit (in the browser only, nothing sent), Try SehatBench (3 public questions, labelled a demo, not medical advice), Copy email. `app/src/routes/fit.tsx`, `app/src/lib/fit.ts`, `app/src/components/TrySehatBench.tsx`, `app/src/content/sehatbench-demo.ts`, `app/src/components/CopyEmail.tsx`.
- **Motion**: GSAP and View Transitions, animating transform, opacity and clip-path only, one large animation at a time, no scroll hijacking, loops or custom cursor. `app/src/motion/homeMotion.ts`.
- **From research to product (§7.3)**: three real CareConnect research notes (S14, S16, S9 with their grades) sort into two themes, one rejected and one accepted; the themes become a one-page PRD (the success metric and the cuts are taken from the repo); the PRD becomes the real CareConnect screen, captioned "working MVP · repository demo data · no users yet". No quotes, no interviews claimed: the repo says none have been run. A unit test compares the grades, the 23-source count, the metric and the cuts with the CareConnect repo. `app/src/components/ResearchToProduct.tsx`.
- **Content, from your uploaded files**: ShopLedger moved to Competitions and challenges as "Build with Codex · OpenAI × GeeksforGeeks · Dec 2026 · Participant". It says you received the completion certificate, that you did not write the original app, and shows no rank or win. RupeeRadar reads "AI engineering challenge · Jun 2026 · Prototype · not deployed". `app/src/content/projects.ts`.
- **CareConnect "What I would do differently"**: its own section, four points copied from the repo's case study. No other project gets one: I searched the 11 project repos cloned here, and only CareConnect has a retrospective.
- **Groups and projects**: seven groups; added ShopLedger, VetReady, JOBHUNTER OS, Gaurav.OS and The Teardown, each with a category, an honest status, and a link or a note saying why there is none. The private repos `bug-finder` and `pm-automation-archive` are not listed (unit test).
- **Self-review fixes**: text covers no longer repeat the title on phones; the gallery shows 4 with "Show all"; the filter bar is sticky only from tablet up; table swipe hint; long evidence links wrap; the header fits at 320 px; screenshots far down a phone page load only when the visitor nears them.
- **Tests**: `app/tests/unit/work.test.ts`, `fit.test.ts`, `research-to-product.test.ts`; browser tests updated or added in `cinematic`, `experience`, `interaction`, `journeys`, `refinements`, `polish`.

## Not checked

- Real phones and tablets: only emulation (Pixel 7 profile, 390 and 768 px viewports).
- Safari and Firefox: tests run in Chromium only. View Transitions only exist in Chromium-based browsers; others get a normal page change.
- The live demo links (ProofFlow, OAuth Setup Navigator, Composio app research, VetReady): this environment's network blocks `gaurav-product.github.io` and `vet-ready-handover.lovable.app`.
- Lighthouse on the real GitHub Pages site, which adds a CDN and HTTP/2.
- A screen-reader walk-through: accessibility is checked by Lighthouse and the automated browser tests only.
- Numbers: the CareConnect numbers are checked against its repo by a unit test. Every other number was traced by hand to its repo or your CV when the facts were corrected (commit f977069), and has no automated check.
