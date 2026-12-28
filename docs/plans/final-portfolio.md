# Final portfolio plan (started 25 Dec 2026)

Source: Gaurav's "Complete master prompt: the final Gaurav.OS portfolio" (25 Dec 2026). It replaces every
earlier prompt, and this file replaces `docs/plans/2026-12-25-master.md`. The prompt, its preview pictures and
its start message are private working files and are never committed.

**Design add-on (25 Dec 2026):** "Add-on prompt: fonts, colour balance and design details" adds to the master
prompt. Where they disagree about **looks**, the add-on wins; facts, pages, releases and approvals don't change.
Gaurav chose **font style A**: Hanken Grotesk for everything, Newsreader only on paper, Mukta for Hindi, IBM
Plex Mono only for real code. The add-on and its pictures are private; the font files and their licences may
be committed. Its tasks are marked **(add-on)** below.

If Gaurav writes **"continue"**, read this file and carry on from the first open item of the current plan.

**The result:** every page looks premium, in one layout and one background family. Every prototype can be seen
and used without a login. A recruiter understands Gaurav in 30 seconds. The site shows what AI can't fake: real
decisions, real proof, honest gaps and real study of the hiring company. Every fact is true, and every honest
label stays.

**Rules that never change**
- No invented facts, users, results, ranks, quotes, titles or dates. Labels such as prototype, concept, no
  users, participant, take-home and private tool stay (they may get shorter).
- No study grades or scores, phone number, home address, keys or other people's data. No health promise or
  diagnosis.
- The prompt's "never show" list (section 0) stays out of this file, commits, PRs, tests, code and Oz's
  knowledge. It is searched for only on the working machine, at the final check of each release.
- Never commit to `main`. Never edit the case-study archive repository; the portfolio only links to it.
- If the prompt conflicts with the code or a fact on the site, show Gaurav both. Don't guess.

**Allowed without asking:** create local branches and commit on them. (Until 27 Dec 2026 pushes were allowed too.)

**Needs Gaurav's clear yes:** pushing, merging, deploying, turning on GitHub Pages, creating a repository, deleting files
or branches, anything that costs money, any key or account. Collected at the end of each stage as one list with
exact clicks.

**Branches:** one stage, one PR. Release 1 is stacked on [PR #11](https://github.com/gaurav-product/portfolio/pull/11)
(`feat/master-p2-oz`): merge #11 first, then each stage PR in order.

Status key: `[x]` done · `[ ]` open · `[~]` in progress · `[!]` blocked or waiting for Gaurav

---

## Current plan: the final pack (27 Dec 2026)
This section is the plan. It replaces every earlier prompt. Older sections below are the record of what was built;
their open items are closed unless a step here names them. The pack's files are private and are never committed.

**Which rule wins:** type, then words, then the guide each follow their own file; everything else follows the look.
**Order:** one step at a time, one branch and one draft pull request for each step, tests green before Gaurav sees it,
then stop. **Needs a clear yes each time:** every push, merge, publish, deletion, paid service, key or access change.

**Every page, before it is shown:** understood in three seconds; one title, one main action, one picture; nothing cut,
crowded or repeated; readable in both modes and on a phone; short movement that explains; sharp real pictures; words that
sound like a person, with the proof one tap away; the same product as the page before it.

### Step 0: check and plan
- [x] Prompts read; all previews opened at 1280 and 390 px, light and dark.
- [x] Compared with the build. Kept: colours, dark mode, theme button, glass, menu, colour field, lens and fold, sound,
  proof marks. To change: listed in the steps below.
- [x] **STOP: Gaurav's yes to this plan and to the new three products on Home** (27 Dec 2026).

### Step 1: finish Stage A, type and word effects on Home. Branch `feat/final-look` (PR 25)
- [x] 1.1 The eight fixes and the six sound rules: F1 to F8, S1 and S2 below. Check: `browsers-look` and
  `browsers-sound` tests in Chrome, Firefox and WebKit.
- [x] 1.2 **Ten text styles** in `app/src/app.css`, checked by `tests/unit/type.test.ts` (each style against the table). All pages
  except the CV and the old 3D pages now use the named styles, so there is no list of pages still to move.
- [x] 1.3 **Guard.** `scripts/check-design.mjs` fails on a size, weight or letter spacing outside the ten styles. In the browser,
  `design.spec.ts` measures every visible text on 19 pages.
- [x] 1.4 **Missing signs.** Arrows on Home, AI and Search are icons or words; the rupee sign comes from Mukta. Left for the words
  step, because the sentence itself changes: arrows inside the titles of Product Thinking and About and in a few project texts.
- [x] 1.5 **Effects as shared parts** in `app/src/motion/effects.tsx`: words rise, words fill, marker, numbers; weight on the More
  menu (`.weigh`). Names roll: step 3. Paper to product, and light passes: step 4.
- [x] 1.6 **Home** at 320, 390, 768, 1280 and 1920 px. Short phones: the title leaves first, so the lens reads the whole note above
  the menu. Text at 200% (the browser's own setting): nothing is cut, More becomes one column.
- [x] 1.7 Fonts, full tests, both modes, Lighthouse.
- [x] **STOP: recording at 390 and 1280 px, and one line for each of the fourteen fix and sound points.** Approved 27 Dec 2026
  after six small fixes:
- [x] 1.8 The lens fades over the last word. The fold keeps soft shading and the phone screen lights up early. The bottom menu
  has a soft fade. The first button leaves before the phone header reaches it. The current page has a tint in More, and only
  it looks selected. The page behind More has a light blur in place of grey. Checks: `browsers-look` and `final-look` tests.

### Step 2: words. Branch `feat/words`, its own pull request
- [x] 2.1 List all visible text: pages, page descriptions, share texts, picture descriptions, form messages, the guide's answers
  in three languages, README, CV wording. Mark each: keep, given text, needs a rewrite.
- [x] 2.2 Check every new sentence against `proof.ts`. A mismatch goes to Gaurav, never a guess.
- [x] 2.3 **STOP: one table (page, old text, new text). Wait for his yes before any change.** Approved 27 Dec.
- [x] 2.4 Add the text. Home gets its two new parts (AI in check, the brief I rejected) and its three products.
- [x] 2.5 The content mistakes: Aaroh "in production"; every false alarm "fixed"; "Not recorded" for GharGyaan and Evamastu;
  Nexus and GharGyaan problems; "Verified" becomes the four proof labels; six studies labelled Sourced with 0 references
  (days 8, 10, 15, 16, 59, 83); British spelling; skills with proof first.
- [x] 2.6 Build check (`scripts/check-writing.mjs`): no sentence over 25 words outside case studies, no word from the "don't use" list, no long dash
  outside quotes. Tests about proof, health and privacy stay as strict as they are.
- [x] **STOP: the pull request, and the five weakest sentences with a better version of each.**

### Step 3: Work, Try my products, project pages. Branch `feat/look-work`
- [x] 3.1 Work: names roll through the title three times and stop; coloured cards arrive; names gain weight; "Competitions and
  challenges" is no longer cut by "View for".
- [x] 3.2 Try my products: large cards stack over each other.
- [x] 3.3 Project page: the card picture grows into the header; new section labels; Evamastu gets one drawn map with its label.
- [x] 3.4 Pictures taken again at 1600 px where they are shown larger than they are. GharGyaan's six phone screens were the only ones too small; retaken from its live demo.
- [x] **STOP: picture sheet, light and dark, and a recording.**
- [x] 3.5 Eight fixes after the stop: no "Now showing" line (the rolling names leave the site); project names in full ink, 560 and
  680 when pointed at; one Filter button on phones; card texts; a drawn funnel labelled "Case data" for PhonePe, a low Aaroh card
  and a real Teardown screen; cards stack only when a whole card fits; old text leaves before the new text comes; CareConnect says
  "What I did" once and starts with the family dashboard.

**Notes from Gaurav, to do on every page when it is redesigned (steps 3, 4 and 7)**
- [x] A dark version of the title picture on AI, Experience, Case studies and Contact; in light mode no visible box edge.
- [x] On phones the title comes first, then the picture. All main titles start at the same height, in the same size.
- [x] No small label above a title that says the same thing. AI cards use Hanken Grotesk.
- [x] Work: nothing cuts "Challenges" in the filter.
- [ ] Check my fit: the normal main button, with a note when it needs text first.
- [ ] One study: the title once, only this site's day number, and no assumptions file, checks, "(derived)" or word count on top.

### Step 4: AI, Skills, Proof, About, Experience, Contact. Branch `feat/look-ai-about`
- [x] 4.1 AI: the scene "AI is a vast field" with `three`, loaded only near it, drawn only while scrolling; three still pictures in
  both modes for reduced motion, no WebGL and slow phones; 45 frames per second or the stills.
- [x] 4.2 One big moment on each other page. Paper to product on About; light passes on AI, after the points are calm.
- [x] 4.3 Twelve fixes after the first look: clear glass, a vast field, no strips, no empty screen between two texts; proof marks at
  the end of a sentence, the filter row, study titles on the card, the gap in the career line, two rows of seven, "All sections".
- [ ] **STOP: pictures, and a recording of the scene.**
- Unused pictures, to delete only after a yes: `public/screenshots/home/90-day-case-studies-{wide,small}.webp`.

### Step 5: OS, the new guide. Branch `feat/os-guide`
- [x] 5.1 Name, glass body, states and panel. At most 15 KB more on first load. The first load did not grow; the moving light is
  2 KB and loads when he opens. Also fixed: scroll watchers read the newest position, so nothing freezes on a slow phone.
- [x] **STOP: recording.** Approved and live since 27 Dec 2026. The old drawing (`Oz.tsx`, `oz-old.css`) is unused and goes only after a yes.
- [x] 5.2 Answers as cards, proof on the page, ask about a sentence, compare, job match (`lib/fit.ts`). One brain, no second one.
  Branch `feat/os-answers`. A yes/no question is answered in its first sentence (`guide/brain/direct.ts`).
- [ ] **STOP: recording of 5.2.** Ask before the push.
- [x] 5.3 Four-stop tour on real pages (`guide/tour.ts`, `Tour.tsx`), small jobs (`guide/jobs.ts`), voice. Branch `feat/os-tour-voice`.
  He speaks only when his voice is on. One line about the microphone comes before its first use. Firefox says "Please type".
- [ ] **STOP: recording of 5.3.** Ask before the push. Real voices and a real microphone still need a test in Chrome and Edge.
- [x] 5.4 Forty questions in three languages, with his answers, weak ones marked. Done 28 Dec 2026: 19 good, 21 fixed (`tests/unit/os-forty.test.ts`).

### Step 6: remove what is old. Branch `feat/remove-old-3d`
- [x] 6.1 Measured the old 3D list and sent it. Approved 28 Dec 2026. The old drawing of OS (`Oz.tsx`, `oz-old.css`) stays until a yes of its own.
- [x] 6.2 Deleted the rooms, their pictures and `@react-three/fiber`. Branch `chore/remove-old-3d`. Every old address still opens its page
  (`content/moved.ts`, `tests/unit/old-3d.test.ts`). All 354 built pages are the same as before. Originals stay in `brand/`.
- [ ] **STOP: ask before the push.**

### Step 7: every other page, browser icon, share pictures, CV. Branch `feat/look-rest`
- [x] 7.1 Case studies, Product Thinking, newsletter, Recruiter, ventures, atlas, search, not found.
- [x] 7.2 The remaining look mistakes, the icon, share pictures and the CV's top line. The guard's list from 1.3 is empty.
- [x] **STOP: pictures.** Approved 28 Dec 2026.

### Step 8: final check
- [x] Every sitemap page in both modes at 390, 768 and 1280 px, looked at one by one. Three visits: a recruiter with 30 seconds, a
  head of product with 10 minutes, a slow phone with keyboard and screen reader.
- [x] Links, demos, proof marks, redirects, share pictures; numbers and dates against the proof file and the CV; the forty
  questions again; accessibility; mobile performance 90 or more, everything else 95 or more; layout shift under 0.05.
- [x] Report: `docs/qa/2026-12-28-final-check.md`.
- [ ] **STOP: short report, with what could not be checked. Wait before the last merge. Then the work is closed.**

### Questions for Gaurav
- **Home's three products:** answered, ProofFlow, Nexus and VetReady (step 2). CareConnect keeps the opening scene and SehatBench the AI part, so each appears once.
- **CLAUDE.md** still describes the old look and Oz. Default: unchanged until Gaurav says yes.

---

## Finished before this plan
- [x] Old plan Phases 1 and 2. Phase 1 is merged and live ([PR #10](https://github.com/gaurav-product/portfolio/pull/10)).
  Phase 2 (Oz: one look, checked answers, Gemini off, better conversation, 60-question proof at 60/60 with
  tricks 10/10) is [PR #11](https://github.com/gaurav-product/portfolio/pull/11), open and waiting for a merge.

## Release 1: ready to apply with

### Stage 1 (section 2): my role and the words. Branch `feat/r1-stage1-role-words`
- [x] 1.1 Title **Product Associate – Research & Analytics** in `app/src/content/roles.ts`. The site, CV, search,
  page descriptions, share images and Oz follow. "Associate Researcher" appears nowhere a visitor, a search
  engine or Oz can show it, including the author lines of six studies (rewritten at build; the archive is not
  edited).
- [x] 1.2 New address `/experience/product-associate-adhyatm-sadhna-kendra`. Both older addresses redirect to it.
- [x] 1.3 The five things he did, in the prompt's order. The internship stays its own entry.
- [x] 1.4 Home first line "I turn research into products you can try." and "Product, research and analysis ·
  3+ years · New Delhi · Available now". Buttons: Try my products, and a quiet "Hiring? Make this page about
  your job". At 1280 × 600 the name, the line and both buttons are visible without scrolling (browser test).
- [x] 1.5 Plain words: remove the notes about how the site works; Evamastu's key decision says "Internal details
  stay with my former employer."; SehatBench is v0.1.0 (no "in development") with an updated cover; sources as
  one small "Sources" line.
- [x] 1.6 The build fails if a removed phrase, the old title or the wrong university is found in the built pages,
  the search data, Oz's knowledge or the CV file.

  **Stage 1 result (25 Dec 2026).** Title, id and both redirects live in `roles.ts`; the six studies' author lines
  are rewritten at build. Home: the new first line and support line; buttons "Try my products" (to `/projects`
  until `/demos` exists) and "Hiring? Make this page about your job" (to `/fit` until idea 7.2 replaces it);
  the hero CV button is gone (the header keeps it). At 1280 × 600 the buttons end at 564 px. Plain words: the
  notes are removed, sources read "Sources: Gaurav's own account (Dec 2026)". SehatBench: v0.1.0 checked
  against its own repository (pyproject `0.1.0`, tag `v0.1.0`); its screenshot frame was redrawn from a real
  v0.1.0 run of the same calibration command (`app/scripts/build-sehatbench-frame.mjs`); its share card
  regenerated. The home share card was regenerated, and a bug fixed: it had picked "LinkedIn" as the name.
  Guard: `app/scripts/check-words.mjs` runs last in `npm run build`; `npm run cv` refuses the same phrases.
  Tests: `tests/unit/role-words.test.ts` (7, red first), `tests/e2e/role-and-hero.spec.ts` (new address, both
  redirects, 1280 × 600); five older specs updated to the new hero.
  Not changed, for Gaurav: SehatBench's own README still says "v0.1, in development"; the old static copy in
  `docs/` (not deployed) still has the old title, and deleting it needs a yes.

### Stage 2 (section 3 + add-on): the look, then STOP
- [x] 2.1 One paper scene (Three.js: one camera, one light, one material; only the object changes), saved as still
  images with Playwright. The script stays in the repo as a build tool and never ships. AVIF and WebP, up to
  150 KB on desktop and 60 KB on phones; only the current page's image loads; contrast measured at the
  brightest point under text.
  Done: `scripts/paper-scenes/` + `scripts/build-paper-scenes.mjs` (build tool; WebP in ImageMagick, AVIF via
  Pillow when `PAPER_PYTHON` is set). Six objects: work stack, experience strip, case-study files, AI Lab punched
  sheet, contact envelope, try-my-products folded screen (dark). Every file is under 10 KB. The picture's paper is
  exactly #F4F7F4, so text sits on plain paper; the object stays in the right 45%. Used on Experience, Research,
  Case studies, AI Lab and Contact. The dark 3D renders no longer appear on paper headers (files kept; deleting
  them needs Gaurav's yes). Work and Try scenes wait for their pages (Stage 3 and Stage 5).
- [x] 2.0 **(add-on)** Fonts: self-host Hanken Grotesk (preload everywhere), Newsreader (paper text only;
  preload only where paper is in the first view), Mukta (Hindi only, `unicode-range`), with size-matched
  fallbacks and licence files. Remove Inter and Space Grotesk everywhere (also `Oz.tsx`, `explore/Scene.tsx`,
  `universe/textures.ts`, `research-detail.tsx`, `scripts/postbuild.mjs`, the CV and share cards), then their
  packages. Show Gaurav the changed brand lines in `CLAUDE.md` and change them in the same PR. Check ₹ and
  joined Hindi letters. Fonts on Home ≤ 70 KB; font layout shift < 0.02.
- [ ] 2.2 One set of parts **(add-on wins)**: ten named text styles with `clamp()` in `rem` and nothing else (no
  `text-[11px]`, nothing under 15 px, no spaced capitals or `.label` eyebrows); paper at least 60% of each main
  page, Obsidian for product sections; green only as a highlighter on paper (one marked line per view, drawn
  once in 500 ms) and as the main button on black; main button on paper is black with paper text; status
  colours from the add-on with words; paper 0 px corners, buttons and fields 10 px, product frames 14 px, round
  only for photo, Oz and dots; one paper shadow, thin lines on frames, no glow; the space scale; 12-column grid,
  1200 px wide, 4 columns and 20 px sides on phones; cards only for things that open; every state (hover,
  pressed, 3 px focus ring, loading, empty, error, done, not available); one motion curve and three times.
  Section header, status dot with plain words and plain footer (email the largest thing) as before.
- [ ] 2.3 Menu: Work · Try my products · Case studies · Experience · About · Contact; search and CV on the right.
  Everything else goes in a second menu and the footer.
- [x] 2.4 Home, Experience and Try my products finished in two versions **(add-on replaces A Quiet / B Bold)**:
  **Paper first** (as the add-on's system picture; Gaurav's favourite) and **Dark first** (the older plan with the
  new fonts). Screenshots at 390 and 1280 px, an honest view of which is stronger and why.
  **STOP: wait for Gaurav's choice**, then use it on every page.
  **Chosen: Paper first** (Gaurav, 25 Dec 2026). The look is now fixed in `content/flags.ts`; page tones live in
  `lib/tone.ts` (Try my products, demos, 3D worlds and the presenter view are black).
- [ ] 2.5 **(add-on)** Build checks: fail on more than ten text styles on a page, Inter, Space Grotesk, #4DFF4D,
  text under 15 px, spaced capitals, a corner size, space or colour off the lists, green text or icons on paper,
  or two main buttons in one section. Cover, blur, grey and AI tests on the screenshots; Home read aloud.
  Done so far: `scripts/check-design.mjs` runs in the build (fonts, #4DFF4D, sizes under 15 px, capitals, cyan or
  violet, corners); `tests/e2e/design.spec.ts` checks seven pages for ten styles, no small text, no green on
  paper and one main button per section. Not yet: space and colour lists, the picture tests, Home read aloud.

**Stage 2 result so far (25 Dec 2026).** Fonts on Home 87 → 62 KB (Hanken 23 KB + Newsreader 39 KB; Plex Mono
no longer loads on reading pages). Text styles on Home 32 → 9, Experience 18 → 8, Work 18 → 8. No text under 15 px.
Also done in 2.2: content width 1280 px at most (1200 px of content, 40 px sides; 20 px sides on phones);
transitions default to 120 ms with the one curve, openings 240 ms, pictures 600 ms.
Also done: share cards remade in Hanken with no code font or capitals; status labels shown in sentence case
through one helper (`src/lib/label.ts`; the stored keys and every label word stay); design.spec checks paper
pages for capitals. Font layout shift measured with fonts slowed by 800 ms: highest 0.019 (Research, phone),
under 0.1 everywhere. 768 px: no sideways scroll on 11 pages.
Still to do in Stage 2: 2.3 menu (waits for
the `/demos` page so "Try my products" has its own address), and the 12-column grid with the full list of
interaction states (Stage 3 layout work, 3.4). ₹ and the Hindi test words checked: fine.

### Stage 3 (section 4): every page
- [ ] 3.1 Page by page, with the 390 px length goals: Home 7,500 · Work 7,000 · Project 6,000 · Experience 4,000 ·
  Case studies 7,000 (merge `/research` and `/case-studies`, redirect, every study keeps its address) ·
  Skills 5,000 (four groups, up to six skills, each linked to proof) · About 5,500 · Recruiter 4,000 ·
  Product Thinking 6,000 · AI Lab 5,500 · The Teardown 4,000 · Contact 2,500 · Now (move into About,
  redirect) · Lab Notes (published notes only, or out of the menus) · Ventures 3,000 ("Concept, not built") ·
  Explore, Universe, Worlds, Districts and Tour behind one footer "Playground" link · Search, 404 and single
  pages in the same parts. No fact is deleted without telling Gaurav.
  **Progress (25 Dec):** done: Case studies merged (own studies first, then "Company teardowns" with search; the
  28-part template grid removed; `/research` and `/now` redirect, every study keeps `/research/<day>`); Now in
  About (`/about#now`); Skills four groups of up to six with proof, "See all skills", no "Not yet" in the main view;
  Recruiter three certificates; Product Thinking three tools first with the question each answers; Contact location;
  Lab Notes out of menus and search (all five are unpublished drafts), noindex; Ventures "Concept, not built";
  `/playground` behind one footer link. About: story in five parts on one drawn line, Gaurav's photo (supplied
  25 Dec, resized only), older sections under "Show more". AI Lab: "What failed, and what I changed" second, with
  sources (replaces "Disclose the misses"); evaluation, rules and experiments under "See more". The Teardown page
  at `/writing/the-teardown` (852 subscribers and 15 editions on 25 Dec 2026, latest edition 21 Dec 2026, three
  to start with); its 3D workshop at `/writing/the-teardown/3d`. Recruiter: joining line, three proofs, "Make this
  page about your job". Product Thinking: one challenge open, principles as a thin list. Project pages: first
  section and Evidence open, the rest under "Read the full case study".
  Lengths at 390 px, measured to the top of the site footer (goal): Work 6,790 (7,000) · CareConnect 5,531 (6,000;
  the earlier 4,935 was measured to an inner footer and was wrong: the page was 15,162) · Experience 2,894 (4,000)
  · Case studies 8,056 (7,000) · Skills 3,482 (5,000) · About 5,664 (5,500) · Recruiter 5,284 (4,000) · Product
  Thinking 7,171 (6,000) · AI Lab 5,012 (5,500) · The Teardown 1,843 (4,000) · Contact 2,347 (2,500) · Ventures
  1,639 (3,000). **Open:** Home (11,037; waits for Stage 5 "Try my products", then the new order).
- [ ] 3.2 The maker's hand on every main page: one crafted detail, a true maker's note (or none), and a closed
  "See how it was made" with two or three real, dated pictures.
  **Blocked on pictures (25 Dec):** the only dated pictures in the repo (docs/stop1, docs/stop2, 24 Dec) show the
  old title and old names, so they cannot go on the site. Needs real pictures from Gaurav (sketches, notes, early
  screens without old facts) before "See how it was made" can be built.
- [x] 3.3 Oz never covers text or a button; on phones he hides while the visitor scrolls down. (At every width he
  steps aside over text or a button; on phones he hides on scroll-down. Browser tests at 1280 px and phone.)
- [x] 3.4 **(add-on)** Layout chosen from the content (one strong thing full width; 7/5 for comparisons; thin-line
  lists for facts; numbers only for real steps; at most one row of equal cards per page; no card in a card).
  Real screens in one frame (thin line, 14 px, name bar) cropped to be readable at 390 px, each with a caption
  that says what to notice. Icons at 16/20/24 only where they help. Charts: one green bar with a black edge, the
  rest grey, the finding as title, same facts as text. Tables: numbers right; lists on phones.
  Done (25 Dec): a browser check on 13 main pages at 1280 and 390 px finds no card inside a card and at most one
  row of equal cards per page; the 01/02 markers on AI Lab rules and Product Thinking principles are gone; Recruiter's
  timeline and education are thin-line lists. Screens, icons, charts and tables were already in this form after Stage 2.
- [x] 3.5 **(add-on)** Small things: new browser icon (paper sheet, folded corner, one #B7FF35 line; Apple touch
  and maskable icons); one share-card template on paper with a marked line and the real screen; CV in the new
  fonts, one column, black on white, one thin green line, text order checked; A4 print for case studies and the
  job page; 404 "This sheet isn't in the drawer." with search and three links; no white flash between paper and
  black; green text selection; `theme-color` per page; writing rules (sentence case, "Apr 2025 – Feb 2026",
  British-Indian spelling, buttons say what happens, no AI-sounding words).
  Done: icons + manifest, paper share cards (`scripts/og-template.mjs`), CV one A4 page in Hanken (the printer
  refuses a second page), A4 print rules, 404 sheet with search, no white flash, British-Indian spelling in visible
  text. Green selection and per-page `theme-color` were already in place from Stage 2.
- [x] 3.6 **(add-on)** Report: before/after pictures of five pages, text styles before and after (Home had 28),
  font KB before and after.
  Before (Stage 1 build, 1280 px, every visible font/size/weight combination): Home 32 styles, 87 KB of fonts;
  Experience 18, 87 KB; Work 18, 102 KB. After: see `docs/stage3/README.md` (pictures, Lighthouse, styles). Firefox
  and WebKit not checked: the browser download host is blocked here.

### AI and proof (owner's prompt "AI and product, with proof for everything", 25 Dec 2026; wins over this plan where they differ)
Rule: no proof, no claim. One step at a time, one draft PR each; ask before every merge, publish or deletion.
- [ ] **Step 1, fix first (on PR #14)**
  - [x] 1.1 "Note" boxes on project pages readable (text #E9DDBA on cream, about 1.2:1; needs 4.5:1). Done: theme text colour, passes AA on paper and black
  - [x] 1.2 Oz's first message on AI Lab readable (#DDE5E1 on #E9EEE9). Done: same fix in Oz's bubble and error line
  - [x] 1.3 CV page: find and fix React error #418 (hydration). Done: Oz hid only at /cv but Pages serves /cv/; ozHiddenOn() + browser test at folder addresses
  - [x] 1.4 CareConnect test count: run its tests, one true number with its date, kept in one place. Done: 142 (70 + 72), run 25 Dec 2026 on CareConnect 638a4b0; app/src/content/test-counts.ts
  - [x] 1.5 Home "From research to product": all text readable from the start at 1280 px. Done: borders and the screen picture animate, text never fades
  - [x] 1.6 SehatBench picture: the "pick the unsafe answer" demo instead of "Rule precision: 0.0%"; true result explained on the project page. Done: new picture and share card; "0.0%" explained on the project page
  - [x] 1.7 Aaroh: "A wellness guide that explains, and never diagnoses" everywhere (site, CV, Oz). Done: site, CV, Oz, case study; guard test added
  - [x] 1.8 Automatic accessibility check (axe) on every main page in the browser tests. Done: tests/e2e/a11y.spec.ts, 16 pages at 390 and 1280 px
- [x] **Step 2, proof system** (`feat/proof-system`). Replaces 7.6.
  - [x] 2.1 `app/src/content/proof.ts`: every claim with its label, link, date checked and what the proof does not show;
    an entry for every project, work note, certificate, AI Lab experiment and unbuilt idea. Done: 68 entries; unit tests
  - [x] 2.2 Adhyatm Sadhna Kendra title and dates "On request" (certificate matches the site, owner, 25 Dec 2026); the work
    under it, the internship and Live Your Best Life stay "My word". The certificate is not published. Done
  - [x] 2.3 A quiet mark beside each claim opens a paper slip (link, date, limit); works by keyboard and by tap. Done:
    `Proof.tsx`, browser tests for Enter, Tab, Esc, a phone tap and the link to the row on /proof
  - [x] 2.4 Marks on Home, Work, Experience, AI Lab and the CV; UI counters marked as not claims. Done
  - [x] 2.5 The build fails when a number on a main page has no mark, or a mark has no entry. Done: `scripts/check-proof.mjs`
  - [x] 2.6 `/proof`: real count of each label, every claim in one table, filters by label and topic. Done: axe clean at
    390 and 1280 px, no sideways scroll at 390, 768, 1280; mobile Lighthouse 99 to 100
  - [x] 2.7 Weekly link check: robots-only answers are "check by hand". Done: `.github/workflows/proof-links.yml`,
    `scripts/proof-links.mjs`; rules unit-tested. The sites outside GitHub can be reached only from GitHub's runner
  - [x] 2.8 Footer: "Open the proof next to any claim. If I can't prove it, the label says so." Done
- [ ] **Step 3, AI page and skills** (`feat/ai-page`): positioning line, one list of target roles, `/ai-lab` becomes "AI"
  ("How I work with AI": six abilities with proof, five Claude skills, what failed, how I use AI, learning); "What AI did /
  What I did" on each project and Case studies; claim-checker demo (fixed rules, not AI).
- [ ] **Step 4, certificates and ProofFlow** (`feat/certificates-proof`): only the owner's `certificates.json`; real names;
  three groups; seven first; hidden ones hidden (Product School, Pendo, Generative AI Mastermind, Build with Codex); IIT
  Roorkee programme with picture and ID, no Verify button. ProofFlow replaces ShopLedger ("Participant", never winner).
- [ ] **Step 5, Try my products** (`feat/demos`): five open demos now, then CareConnect, GharGyaan, Nexus. Same as Stage 5.
- [ ] **Step 6, Home, CV, Oz, final check** (`feat/ai-release`): new Home order (7,500 px), case studies wording, CV,
  Oz answers from the proof file; done when every check is green, no axe error, Lighthouse 95+ on Home, AI, Proof, Demos.

### Stage 5 (section 6): Try my products
- [ ] 5.1 One demo list (link, cover, steps, status, limits). One change switches a product from screenshots to
  its live demo.
- [ ] 5.2 `/demos`: "Try my products." First row CareConnect, Nexus, GharGyaan, then the four groups, then the
  "Not public" list (Evamastu, JOBHUNTER OS, with reasons). ShopLedger keeps its participant label.
- [ ] 5.3 `/demos/<name>` for every product: steps on the left, the product in one frame on the right (loads only
  after a click, direct link after 10 seconds, new tab if framing is refused), "Me and AI" slot, limits and the
  case study link. Until a demo is live: a walkthrough of real screenshots marked "Screenshots, live demo
  coming".
- [ ] 5.4 Linked from the Home hero, menu, Work, every project page, Recruiter and Oz. Each product page has its
  own share image.

### Stage 7, Release 1 ideas (section 8)
- [ ] 7.2 "Make this page about your job": paste a job post or tap a role; a one-page sheet of requirements,
  proof with links, honest gaps ("Not shown here. Ask me"), no score; Save as PDF, Copy link, Email Gaurav;
  the link holds only the role and proof numbers after `#`; no network request (tested); 20 real-style job
  posts tested and wrong matches shown to Gaurav; `/fit` keeps working.
- [x] 7.6 Replaced by AI and proof, step 2 (marks are always on; no switch). Was: Proof mode: a switch on every main page; marks Public proof, My word, Not proven, from the sources in
  `app/src/content`; never upgraded; off by default; the build prints claims without a source.
- [ ] 7.7 Company pages `/for/<company>` from one template, for the 15 best-supported studies only (list shown to
  Gaurav first); out of search engines and menus; linked from the job page when a pasted post names a studied
  company.

### Release 1 close
- [ ] Final check (section 10) on the release, report, and one list of clicks for Gaurav. Ask to merge and publish.

## Release 2: ready to impress
- [ ] Stage 4 (section 5): live demos, one branch and PR per repository, in this order:

| # | Repository | Status |
|---|---|---|
| 1 | ghargyaan | [ ] |
| 2 | nexus | [ ] |
| 3 | careconnect (sql.js; prove one path first) | [ ] |
| 4 | sehatbench (13 branches: check first, don't disturb them) | [ ] |
| 5 | shopledger-legacy-workshop (find the original source and credit it; ask before publishing) | [ ] |
| 6 | rupee-radar | [ ] |
| 7 | phonepe-smart-spend-coach-capstone | [ ] |
| 8 | aaroh (question Q-AAROH below) | [!] |
| 9 | proofflow, oauth-setup-navigator, composio-app-research | [ ] |

- [ ] Idea 1, The Fold on Home. **(add-on)** While the note becomes a phone, the page turns from paper to black.
  **STOP:** screen recordings at 390 and 1280 px first.
- [ ] Idea 5, "You decide" (`/decide`, six real decisions from the logs) and "Where I changed my mind".
- [ ] The other animations (experience line, case study walkthrough, demo opening, Teardown count) and the small
  shared ones; remove competing older effects.
- [ ] Release 2 close: final check, report, ask to merge and publish.

## Release 3: complete
- [ ] Oz 7.1 look and 7.2 voice. **STOP (7.5):** the expression sheet in two versions and three voices saying the
  same four lines. Then 7.3 answering rules, 7.4 brain (checked first, Chrome's built-in model only when already
  "available", then Gemini, then an honest "I don't know").
- [ ] Oz 7.6 proof: the 60 questions rewritten the way people really type (short, misspelt, no context), spoken
  files checked against their text, and three role tests (hurried recruiter, doubtful hiring manager, breaker).
- [ ] Idea 8, Oz's report card (`/ask/report-card`), numbers written only by the test run.
- [ ] Section 4b: the Workshop (`/made`). **Show Gaurav the list with pictures and wait for his yes.** `/learning`,
  the one honest path on About, a Live Your Best Life detail page, and the Writing entrance with "find a study
  by question" (15 test questions, weak results shown).
- [ ] Idea 3 "Me and AI" on product pages (only from written decisions), Idea 4 Bring your own AI (`/for-ai`,
  `profile.json`, the Recruiter button, a real agent test, `docs/LATER.md`), Idea 9 Interview mode (`/present`),
  Idea 10 the story of this site, Idea 11 only if HELLO_VIDEO is given.
- [ ] Section 9: Teardown count with its date (hidden after 120 days), no expiring text, a weekly link check that
  opens one issue, `docs/HOW-TO-UPDATE.md`, pinned versions, share images in the new look, clean-up list.
- [ ] Release 3 close: final check, report, ask to merge and publish.

## Release 4: the next step (only after Releases 1 to 3 are live and tested)
- [ ] Idea 12 Check it live · Idea 13 Point at anything · Idea 14 Let Oz show you (replaces the current 60-second
  tour; one tour only) · Idea 15 Take this with you · Idea 16 The site as it was. Each must work with AI off, on a
  phone and after five years without an update.

---

## Final look (26 Dec 2026): one design, light and dark
Gaurav's newest prompt. It changes how every page looks and moves. The words, the facts and the proof system stay.
Branch `feat/final-look`, one draft pull request for each stage. **Ask before every merge, publish or deletion.**

**Rules this replaces:** "research on paper, products on black", "no glass", "one light theme", "paper has sharp
corners only", "no colour except green". `scripts/check-design.mjs` and `tests/e2e/design.spec.ts` follow the new
rules. `CLAUDE.md` still describes the old look (Brand section); Gaurav decides if that text changes.

### Stage A: shared parts and Home
- [x] A1 **Colours.** Files: `app/src/app.css`, `app/src/lib/theme.ts`, `app/src/root.tsx`; `app/src/lib/tone.ts` goes.
  Test first: `tests/unit/theme.test.ts` (contrast of every text and background pair in both modes, 4.5 for text and
  3 for edges; the theme check runs before the stylesheet). Done when it passes and no page has its own dark code.
- [x] A2 **Theme button.** Follows the device, remembers a press, opens as a circle, changes at once with reduced
  motion. Test: `tests/e2e/final-look.spec.ts`. Done when a dark page's first paint is dark (no white flash).
- [x] A3 **Colour field.** `app/src/components/Backdrop.tsx`: three tints for each page group, moved only by scroll.
- [x] A4 **Glass and menu.** `app/src/lib/glass.ts`, `app/src/components/Header.tsx`: logo, menu with the glass drop,
  theme button and CV; on phones the menu sits at the bottom (Work, AI, About, More). More grows into a panel with
  the other pages, Search, Oz and Recruiter Mode. Done when it works by keyboard, before the scripts load, with
  "reduce transparency", and in Chrome, Firefox and WebKit.
- [x] A5 **Six effects.** `app/src/motion/effects.tsx`: words rise, words fill, cards arrive, screens slide, numbers
  count, page change. Done when the text is in the page before scripts and nothing moves with reduced motion.
- [x] A6 **Home.** The lens reads the CareConnect note, the finding turns green, the note folds into the phone; the
  wide line; three products; one filling sentence; one ending. What leaves Home stays on its own page: AI abilities on
  `/ai-lab`, decision D-01 on the CareConnect page, experience on `/experience`, the other demos on `/demos`.
- [ ] A7 **Checks.** Types, unit tests, build checks, all browser tests, axe in both modes at 390 and 1280, Lighthouse
  for Home. Then a recording at 390 and 1280 px in both modes. **STOP: wait for Gaurav's yes.**

#### Stage A, Gaurav's fixes (26 Dec 2026). The direction is approved. Same branch, no merge yet.
Test for F1 to F8: `app/tests/e2e/browsers-look.spec.ts`, in Chrome, Firefox and WebKit, light and dark, 390 and 1280 px.
- [x] F1 **Lens.** It starts on real words, holds the same note in larger type, and leaves the paper before the fold.
- [x] F2 **Fold.** Both sides go behind, then the paper turns once and the phone is on its other side. Paper or phone
  is always there, never see-through, never empty.
- [x] F3 **Captions.** The old one is gone before the new one appears.
- [x] F4 **Header.** Page text fades into the page's own colour field before it reaches the menu.
- [x] F5 **More.** Only the current page is marked; a focus ring only with the keyboard; every label on one line from 320 px.
- [x] F6 **Pictures.** New screens from the live demos, one wide and one phone-size for each card; a light edge in the dark.
- [x] F7 **Proof.** Each mark says "Proof", with a 44 px tap area. The line "Tap a dot" is gone.
- [x] F8 **Oz.** He looks for words under him and steps aside; his bubble waits for a clear place; on small screens he
  lives in More, except on Home.

#### Stage A, soft click sounds. This replaces the "no sound" rule of the final-look prompt.
Test: `app/tests/e2e/browsers-sound.spec.ts`, in the same browsers.
- [x] S1 `app/src/lib/sound.ts`: off by default, remembered on the device, one sound for one action, silent while Oz
  talks. `app/src/lib/soundbox.ts` makes the five sounds and is loaded only after sound is on. No files, no package.
- [x] S2 A Sound switch in More, with keyboard and screen reader support. Oz uses the same sounds; his voice keeps its own button.
- [ ] S3 The old 3D pages keep their own sound button until Stage D.

### Stage B: Work, Try my products, project pages
Replaced by Step 3 of the current plan.
- [ ] Work: names roll through the title, coloured cards arrive, glass filter row that never meets the menu.
- [ ] Try my products: large cards that stack. Project pages: the card picture grows into the header.
- [ ] Done when all three have light and dark pictures on the sheet with Home and look like one product.

### Stage C: AI, Skills, Proof, About, Experience, Contact
Replaced by Step 4 of the current plan.
- [ ] AI: the one 3D scene, loaded only near it, with still pictures for reduced motion, no WebGL and slow phones.
- [ ] One big moment on each other page, from the prompt's table. **STOP: show a recording of the scene.**

### Stage D: remove the old 3D
Replaced by Step 6 of the current plan.
- [ ] List every page, folder, file size and package. **STOP: wait for Gaurav's yes before deleting anything.**
- [ ] Move the shared parts out first (Oz's sound, the redirect helper, the study map data, the shared pictures).
- [ ] Every old address opens the right page in one step.

### Old 3D: what would be removed in Stage D (measured 26 Dec 2026; nothing is deleted yet)

Found from the import graph and the built pages, not from names. **Waits for Gaurav's yes.**

**1. Pages (11 routes).** Each old address opens a normal page through the site's own "moved" pages.

| Address | Opens |
|---|---|
| `/explore`, `/explore/city`, `/playground`, `/worlds`, `/universe` | `/projects` |
| `/universe/<slug>`, `/worlds/<slug>` | the project's page, or `/projects` |
| `/tour` | `/` |
| `/writing/the-teardown/3d` | `/writing/the-teardown` |
| `/ventures/<slug>/world` | `/ventures/<slug>` |
| `/districts/<id>` | `/projects`, `/ai-lab`, `/case-studies` or `/experience`, as in the prompt |

**2. Code (about 280 KB of source).** `src/universe/` (16 files; `audio.ts` stays); `src/components/explore/` (1 file, 22 KB); routes `universe`, `universe-redirect`, `worlds`, `world`, `teardown-world`, `venture-world`, `explore`, `tour`, `playground`, `district` (97 KB); `src/content/districts.ts`, `src/content/solar.ts`, `src/lib/ambient.ts` (15 KB).

**3. What visitors stop downloading.** The 3D library file is 896 KB before compression. Only the new AI scene will load it after Stage C.

**4. Pictures (about 9 MB).** `public/universe/` (7 files, 1.0 MB, with its Earth credit on About). In `public/cinematic/`, 32 pictures in 10 sizes each (320 files, 7.8 MB) that no normal page shows: 5 district pictures, the world picture, 7 project brand pictures, 8 project renders and 11 page renders. Kept: the logo, `brand-the-teardown` and `how-i-think`.

**5. Tests.** `universe`, `worlds`, `gpu` and `playground-only` browser tests and `universe.test.ts` (833 lines). New tests check every old address instead.

**6. Package.** `@react-three/fiber` (nothing else uses it). `three` stays for the AI scene; `gsap` stays or goes when Stage B to E show if anything needs it.

**7. Links and words.** The footer's Playground link, search entries, Oz's 3D answers and suggestions, and the 3D words on `/atlas`.

**Moved out first, because normal pages use them:** `universe/audio.ts` (Oz), `withQuery` in `universe-redirect.tsx` (`moved.tsx`), `content/studyMap.ts` (`/atlas`), and the parts of `content/universe.ts` that Oz and About use.

**Already unused before the 3D goes** (check once more, then remove): `src/motion/homeMotion.ts`, `src/components/CopyEmail.tsx`, `src/interaction/interaction.css`.

**A question, not in the count:** `audit/UNIVERSE*` notes and `audit/screens/universe-90/` (15 MB) are history of the old 3D. They stay unless Gaurav says otherwise.

### Stage E: everything else
Replaced by Step 7 of the current plan.
- [ ] All other pages, pictures, the nine mistakes, browser icon, share pictures and the CV line.
- [ ] Final check in Chrome, Firefox and WebKit, both modes; mobile Lighthouse 90 / 95 / 95 / 95; layout shift under
  0.05; name the three weakest pages. Then the design is closed.

---

## Carried over from the old plan
- Old Phase 3 (product repositories) is Release 2, Stage 4 above. Its open question is Q-AAROH.
- Old Phase 4 (demos in the portfolio) is Stage 5 above.
- Old Phase 5: The Fold replaces the research lens (it was never built); the other four animations are in
  Release 2.
- Old Phase 6: share images are in section 9. The booking button stays out (BOOKING_LINK is blank).
- Old final check is section 10, now with Firefox and WebKit too.

**Dropped, because the final prompt doesn't ask for them:** "Send to a colleague" (Idea 15's "Email Gaurav" and
the job page's "Copy link" cover sharing) and "What's new" (section 9 forbids text that expires).

## Inputs (section 1; blank means the default applies)
- INTERN_WORK: blank → title and dates only
- HERO_IMAGES: blank → make the paper images (section 3)
- GEMINI_READY: blank → built, switched off; voice files wait too
- MAKER_FILES: given (SQL Support Simulator and Teardown Studio), for Release 3
- SQL_LEVEL: blank → only what the CV lists
- BOOKING_LINK: blank → no booking button
- HELLO_VIDEO: blank → no video and no empty space for it
- Title at Adhyatm Sadhna Kendra: confirmed by Gaurav on 25 Dec 2026

## Questions and approvals waiting for Gaurav
- Merge [PR #11](https://github.com/gaurav-product/portfolio/pull/11) (Oz, old Phase 2). Release 1 is stacked on it.
- Q-AAROH (from the old plan): if the `aaroh` repository is synced to a Lovable project, a push changes that
  project. Is that OK?
- Deletions waiting for a yes: `app/src/components/AskGaurav.tsx` (unused), `app/design/oz/` draft A, the old
  local branches, and the merged remote branches.
- Keys and accounts: the Gemini key, the Cloudflare account for `guide-api`, and the GitHub variable
  `VITE_GUIDE_API_URL`.
- The `claude-review.yml` check always fails until the `CLAUDE_CODE_OAUTH_TOKEN` secret is added.
- The exact title of the 22 Dec Teardown edition.
