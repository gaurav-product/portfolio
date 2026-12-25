# Final portfolio plan (started 25 Dec 2026)

Source: Gaurav's "Complete master prompt: the final Gaurav.OS portfolio" (25 Dec 2026). It replaces every
earlier prompt, and this file replaces `docs/plans/2026-12-25-master.md`. The prompt, its preview pictures and
its start message are private working files and are never committed.

If Gaurav writes **"continue"**, read this file and carry on from the first open item.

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

**Allowed without asking:** create branches, commit, push those branches and open PRs in `portfolio` and the
product repositories in section 5. Add `sql.js` for CareConnect only.

**Needs Gaurav's clear yes:** merging, deploying, turning on GitHub Pages, creating a repository, deleting files
or branches, anything that costs money, any key or account. Collected at the end of each stage as one list with
exact clicks.

**Branches:** one stage, one PR. Release 1 is stacked on [PR #11](https://github.com/gaurav-product/portfolio/pull/11)
(`feat/master-p2-oz`): merge #11 first, then each stage PR in order.

Status key: `[x]` done · `[ ]` open · `[~]` in progress · `[!]` blocked or waiting for Gaurav

---

## Finished before this plan
- [x] Old plan Phases 1 and 2. Phase 1 is merged and live ([PR #10](https://github.com/gaurav-product/portfolio/pull/10)).
  Phase 2 (Oz: one look, checked answers, Gemini off, better conversation, 60-question proof at 60/60 with
  tricks 10/10) is [PR #11](https://github.com/gaurav-product/portfolio/pull/11), open and waiting for a merge.

## Release 1: ready to apply with

### Stage 1 (section 2): my role and the words. Branch `feat/r1-stage1-role-words`
- [~] 1.1 Title **Product Associate – Research & Analytics** in `app/src/content/roles.ts`. The site, CV, search,
  page descriptions, share images and Oz follow. "Associate Researcher" appears nowhere a visitor, a search
  engine or Oz can show it, including the author lines of six studies (rewritten at build; the archive is not
  edited).
- [ ] 1.2 New address `/experience/product-associate-adhyatm-sadhna-kendra`. Both older addresses redirect to it.
- [ ] 1.3 The five things he did, in the prompt's order. The internship stays its own entry.
- [ ] 1.4 Home first line "I turn research into products you can try." and "Product, research and analysis ·
  3+ years · New Delhi · Available now". Buttons: Try my products, and a quiet "Hiring? Make this page about
  your job". At 1280 × 600 the name, the line and both buttons are visible without scrolling (browser test).
- [ ] 1.5 Plain words: remove the notes about how the site works; Evamastu's key decision says "Internal details
  stay with my former employer."; SehatBench is v0.1.0 (no "in development") with an updated cover; sources as
  one small "Sources" line.
- [ ] 1.6 The build fails if a removed phrase, the old title or the wrong university is found in the built pages,
  the search data, Oz's knowledge or the CV file.

### Stage 2 (section 3): the look, then STOP
- [ ] 2.1 One paper scene (Three.js: one camera, one light, one material; only the object changes), saved as still
  images with Playwright. The script stays in the repo as a build tool and never ships. AVIF and WebP, up to
  150 KB on desktop and 60 KB on phones; only the current page's image loads; contrast measured at the
  brightest point under text.
- [ ] 2.2 One set of parts: page header, one green main button per view, outline second buttons, one card,
  status dot with plain words, text 14 px and up (body 17–18 px desktop, 16–17 px phones), IBM Plex Mono only
  for code and data, three section spacings, one or two light paper sections per main page, plain footer.
- [ ] 2.3 Menu: Work · Try my products · Case studies · Experience · About · Contact; search and CV on the right.
  Everything else goes in a second menu and the footer.
- [ ] 2.4 Home, Experience and Try my products finished in two versions, **A Quiet** and **B Bold**.
  Screenshots at 390 and 1280 px, with a recommendation. **STOP: wait for Gaurav's choice.**

### Stage 3 (section 4): every page
- [ ] 3.1 Page by page, with the 390 px length goals: Home 7,500 · Work 7,000 · Project 6,000 · Experience 4,000 ·
  Case studies 7,000 (merge `/research` and `/case-studies`, redirect, every study keeps its address) ·
  Skills 5,000 (four groups, up to six skills, each linked to proof) · About 5,500 · Recruiter 4,000 ·
  Product Thinking 6,000 · AI Lab 5,500 · The Teardown 4,000 · Contact 2,500 · Now (move into About,
  redirect) · Lab Notes (published notes only, or out of the menus) · Ventures 3,000 ("Concept, not built") ·
  Explore, Universe, Worlds, Districts and Tour behind one footer "Playground" link · Search, 404 and single
  pages in the same parts. No fact is deleted without telling Gaurav.
- [ ] 3.2 The maker's hand on every main page: one crafted detail, a true maker's note (or none), and a closed
  "See how it was made" with two or three real, dated pictures.
- [ ] 3.3 Oz never covers text or a button; on phones he hides while the visitor scrolls down.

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
- [ ] 7.6 Proof mode: a switch on every main page; marks Public proof, My word, Not proven, from the sources in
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

- [ ] Idea 1, The Fold on Home. **STOP:** screen recordings at 390 and 1280 px first.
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
