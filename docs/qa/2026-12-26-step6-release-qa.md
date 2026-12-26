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
| Browser tests | Pass | Full Playwright run, desktop and mobile: 350 passed, after the CV link fix and the shorter experience list |
| Accessibility | Pass | axe (WCAG 2 A/AA) at 390 and 1280 px on 18 main pages, `/demos` added: 37 passed |
| Build checks | Pass | check-words, check-design, check-proof (8 pages, 81 entries) |
| CV | Pass | `node scripts/build-cv.mjs`: one A4 page, 105 KB, no phone number |
| Mobile Lighthouse | Pass (≥95) | Home 99/100/100/100, AI 96/100/100/100, Proof 100/100/100/100, Demos 100/100/100/100 (performance, accessibility, best practices, SEO) |
| Home height | Pass | 7,089 px at 390 px (goal 7,500), 5,675 px at 1280 px, after experience on Home became one row per role |
| Sideways scroll | Pass | 0 px at 390 and 1280 px; 0 console errors |
| Built-site search | See note | "Root Cause Health": 0. Hidden certificates: 0 (one "Product School" hit is a source citation in the Linear study). "shopledger" remains only as the old URL that redirects to Work, and in the unused cover file awaiting deletion approval. "root cause" remains in studies of other companies as an analysis term, never about Aaroh |
| Certificate links | Not checked here | This container cannot reach the certificate hosts. The weekly `proof-links` workflow checks them; see the PR |

## Open
- Deleted the ShopLedger cover (`brand/assets/covers/cover-shopledger.svg`) and the unused `ResearchToProduct` component, approved 26 Dec 2026.
- Oz and the site search still find 3D pages when asked by name; menus no longer link them.
- Settled 26 Dec 2026: the owner keeps "with Masai School" on the IIT Roorkee programme's education line and "taught with Masai School" in the certificate note and proof entry. No change.
