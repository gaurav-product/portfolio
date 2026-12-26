# Release check: step 6 (Home, case studies, Playground, CV, Oz), 26 Dec 2026

Branch `feat/ai-release`. Verdict: **Go with fixes** (no Critical; the items under "Open" need the owner).

## What changed
Home has a new order (first screen, three products to try, three AI proofs, one decision, experience, newsletter, contact),
and each project appears once. Five case studies are featured, each with how AI helped. The 3D pages and the two unbuilt ideas
are reached from Playground only. The CV has an "AI work" part. Oz answers five questions from the proof file.
Demo cards carry proof marks. The research pages use the approved Aaroh wording.

## Checks
| Area | Result | Evidence |
| --- | --- | --- |
| Unit tests | Pass | `npx vitest run`: 29 files, 421 tests passed |
| Browser tests | Pass after fixes | Full Playwright run (desktop and mobile); the two failures it found (CV links without `rel=noopener`) were fixed and their spec re-run: 14 passed |
| Accessibility | Pass | axe (WCAG 2 A/AA) at 390 and 1280 px on 18 main pages, `/demos` added: 37 passed |
| Build checks | Pass | check-words, check-design, check-proof (8 pages, 81 entries) |
| CV | Pass | `node scripts/build-cv.mjs`: one A4 page, 105 KB, no phone number |
| Mobile Lighthouse | Pass (≥95) | Home 99/100/100/100, AI 96/100/100/100, Proof 100/100/100/100, Demos 100/100/100/100 (performance, accessibility, best practices, SEO) |
| Home height | Not met | 7,997 px at 390 px; goal 7,500. Footer 1,167 px, experience 1,763 px |
| Sideways scroll | Pass | 0 px at 390 and 1280 px; 0 console errors |
| Built-site search | See note | "Root Cause Health": 0. Hidden certificates: 0 (one "Product School" hit is a source citation in the Linear study). "shopledger" remains only as the old URL that redirects to Work, and in the unused cover file awaiting deletion approval. "root cause" remains in studies of other companies as an analysis term, never about Aaroh |
| Certificate links | Not checked here | This container cannot reach the certificate hosts. The weekly `proof-links` workflow checks them; see the PR |

## Open
- Home is about 500 px over the goal. Options: collapse the experience bullets on Home behind "See all", or drop the newsletter card (it is also in the footer).
- Delete `app/public/brand/covers/cover-shopledger.svg` (needs approval).
- Oz and the site search still find 3D pages when asked by name; menus no longer link them.
- The IIT Roorkee programme's education line reads "with Masai School"; the update file asks for "taught with Masai School". Owner to confirm.
