# Step 6: Home, case studies, CV, Oz and final check (`feat/ai-release`)

Source: the proof-pack prompt, sections 8, 9 and 10. One pull request.

## Tasks

1. **Home order** (`app/src/routes/home.tsx`, `app/src/components/premium.tsx`, new `app/src/components/HomeSections.tsx`)
   - New order: first screen, then try three products (dark), then three AI proofs, then one decision I changed, then experience, then newsletter, then contact.
   - Each project appears once:
     - Try: ProofFlow, Nexus and VetReady (VetReady keeps its take-home label).
     - AI proofs: SehatBench, GharGyaan and Composio research, from `ABILITIES`.
     - Decision: CareConnect D-01, quoted from its decision log, with links to the log and the live demo.
   - Removed from Home (each still has its own page):
     - the four featured cards and the seven groups;
     - the hero's CareConnect block;
     - "From research to product";
     - "Now";
     - the case-study counter.
   - Test first: the Home e2e checks this section order and that each project slug appears once.
   - Done when: Home is no taller than about 7,500 px at 390 px.
2. **Case studies** (`StudyLibrary.tsx`, `case-studies.tsx`)
   - The teardowns are about 8,000 words each, so they lose the word "short".
   - Five own case studies are featured, each with one line on how AI helped, taken from the existing "What AI did" text.
   - Test first: a unit test asserts no "short case studies", five featured, and an AI line on each.
3. **Playground only**
   - Check that the 3D city, solar system, worlds, tour and the two unbuilt ideas are linked only from Playground.
   - Test: a link crawl of the main pages.
4. **CV** (`cv.tsx`, `profile`, CV PDF)
   - Same positioning; a short "AI work" part with three proofs and links; only proven certificates; one page in print.
   - Test first: a CV unit test and a print check (one A4 page).
5. **Oz** (`checked.ts`): add five checked answers built from `proof.ts`, `ABILITIES`, `HOW_I_BUILD`, `certificates.json` and the skills list, each with a link:
   - "What AI work has he done?"
   - "Did AI write this?"
   - "Which claims are not proven?"
   - "Show me his certificates"
   - "What are Claude skills?"
   - Test first: one oz-checked test per question, in EN, plus Hinglish and HI for one.
6. **Proof coverage**
   - Every claim on Home, AI, Work, Experience and the CV has a `proof.ts` entry.
   - Extend check-proof to these pages, then add any missing entries. Never invent: anything unproven gets a label.
7. **Final check** (section 10)
   - All GitHub checks green.
   - axe at 390 and 1280 px on the main pages.
   - Certificate links open, and the IIT picture and ID are shown.
   - The built site contains no "ShopLedger", "root-cause" or hidden certificate.
   - Mobile Lighthouse at 95 or more for Home, AI, Proof and Demos.
   - A report on the five weakest claims.

## Rules kept
Section 9: nothing invented; no grades or degree subjects; no health promises; no private data. Title: "Product Associate – Research & Analytics". Paper first, one green mark per screen. Simple English, no long dashes.

## Status (26 Dec 2026)
- Task 1 Home: done. 7,997 px at 390 px (from 12,337); goal 7,500 not met, see the QA report.
- Tasks 2–3 Case studies and Playground only: done.
- Task 4 CV: done, one A4 page.
- Task 5 Oz: done, five answers with links, EN, Hinglish and HI.
- Task 6 Proof coverage: done, unit test for every demo, AI proof, role and shown certificate.
- Task 7 Final check: see `docs/qa/2026-12-26-step6-release-qa.md`.
