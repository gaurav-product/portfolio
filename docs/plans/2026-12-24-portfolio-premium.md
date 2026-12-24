# Plan: premium design and all the work (portfolio-premium)

Branch `feat/portfolio-premium`, from `feat/portfolio-2027` at 42362c2 (PR #6 is not merged). Approved by the owner's Prompt 2: this plan and local commits only.

Baseline (24 Dec 2026, on 42362c2): typecheck pass, unit 129/129, build 344 routes, browser 195 passed / 0 failed / 25 skipped.

Section 1 inputs are blank, so the defaults apply: RupeeRadar is shown as "AI engineering challenge, Jun 2026" with no result; ProofFlow stays under "Products I'm building"; no other competitions; Aaroh gets a designed text cover; WhizHack is not shown.

## 1. Problems that don't depend on the new design (done when each has a fix or a test)
- SehatBench: the repo says 5 of 6 causes were fixed and 2 ChatGPT answers stay flagged ("need judgement"); correct the card, highlight, case study and Oz knowledge. "v0.1, in development" is still current (CHANGELOG: 0.1.0 not yet tagged).
- Contact typo: "Product internships roles" becomes "product internship roles".
- Footer: say where screenshots come from.
- Oz on phones: replace the floating tab with an "Oz" button in the phone header.
- The rest (empty image boxes, CareConnect alone, VERIFIED noise, same card everywhere, mismatched images, cover number overlap, Work page length, filters) are fixed by the redesign in step 4.

## 2. All the work, in seven categories (done when every project has exactly one category and an honest status)
- `ProjectGroup` type with seven values. One `group` per project. New entries: ShopLedger (repo read: 9 original commits from 2021 by others, 2 by Gaurav in Dec 2026, 13 tests), VetReady (no repo; owner's description; the Lovable link is not reachable from this environment, so it is not linked until confirmed), JOBHUNTER OS (private tool, no link), Gaurav.OS (this site), The Teardown.
- "Ideas, not built": Interview Radar and Repass in one line.

## 3. Screenshots (done when every project has a real screenshot or a labelled text cover)
- From repos, pinned to a commit: CareConnect, GharGyaan, Nexus, OAuth Setup Navigator.
- Run locally with the repo's sample data: RupeeRadar (synthetic test fixture CSV, fresh database), ProofFlow (Load demo), ShopLedger (sample catalogue, billing screen only, no customer ledger), Composio research page (built `index.html`, header with legal name cropped out).
- SehatBench: real `sehatbench calibrate` output on the repo's 40 real answers, rendered as a terminal panel and labelled as such.
- All frames: 16:10, top crop, 1600 and 800 px WebP.

## 4. STOP 1
Homepage hero, one featured case file and the Work page at 390 and 1280 px, in a calm and a bold version. Wait for the owner's choice.

## Later (after STOP 1)
Apply the design everywhere; Role view, Check my fit, Try SehatBench (each with tests); animations; self-review at 390/768/1280; Lighthouse; STOP 2.
