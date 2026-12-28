# Final check: the whole site before the last merge, 28 Dec 2026

Branch `feat/look-rest`. Verdict: **Go**

## Found and fixed
Each fix has a test that failed before it.

| What was wrong | Now |
| --- | --- |
| A quick second tap was lost for about a second while the page was changing, in every browser | The tap ends the movement and counts |
| The internship page was wider than a phone | The links to other jobs wrap |
| Proof marks on the white CV sheet were too pale in dark mode | Same colours as in light mode |
| Five pages named the CV as a source | They say "My word". The CV is never proof |
| Two Aaroh claims were marked verified, while the proof file says "My word" | Both say "My word" |
| The search texts of over 80 studies stopped inside a word. On Cipla it cut a number: "₹407." for "₹407.24 Cr" | They end at a whole word |
| A line moved on the Cipla study while the page loaded (0.147) | 0. The ₹ sign travels with the styles, so an English page with amounts no longer fetches the Hindi font (about 100 KB a file) |
| The funnel table was cut on a laptop, RICE names and footer links were squeezed on a tablet | They have room |
| The PRD builder said "Add user storie" | "Add user story", "criterion", "dependency" |
| OS did not understand "thanks" | It answers in English, Hindi and Hinglish |

## Checks
| Area | Result | Evidence |
| --- | --- | --- |
| Every page | Pass | 308 sitemap pages, 390, 768 and 1280 px, light and dark: 1,848 views measured for sideways scroll, cut text, titles, pictures, errors, movement and axe (axe at 390 and 1280). After the last fixes all 308 pages were measured again at 390 and 768 px on the final build: nothing found |
| Looked at by eye | Pass | Every main page, project, tool, job and idea. Of the 90 studies and the skills, samples |
| Unit tests | Pass | 42 files, 823 tests |
| Browser tests | Pass | 521 passed, 0 failed. 30 skipped by design: phone-only or desktop-only cases, and the intro film, which is off |
| Build guards | Pass | words, writing, design, proof (81 entries) |
| Links | Pass | 22,229 links on 354 pages, no missing page or anchor. 38 old addresses reach a real page |
| Share pictures, search texts | Pass | 12 pictures, all 1200 × 630. No missing or repeated title or text |
| Demos | Pass | All eight addresses open |
| CV | Pass | One page. Titles, dates and courses match the site |
| Mobile Lighthouse | Pass | Home 93, AI 97, About 94, Work 95, Case studies 97, Demos 95, Ask 92, Recruiter 97, CareConnect 93, Playground 96, a study 98. Everything else 99 or 100. Largest movement 0.006 |
| Desktop Lighthouse | Pass | 98 to 100 |
| Forty questions to OS | Pass | Every answer read. Refusals are right |
| Three visits | Pass | Recruiter: CV downloaded in under 7 s from Home. Head of product: Work, CareConnect, proof slip, Check my fit, no errors. Slow phone (400 kbit/s, slow processor): title readable after 1.3 s, clear keyboard order, 0 controls without a name |

An old address (`/research`) scores 81 on a phone because it forwards to Case studies. Nothing on the site links to it.

## Not checked
- A real iPhone or Safari on this computer. Safari's engine runs only in GitHub Actions, after a push.
- A real screen reader. Names, headings and landmarks were read from the browser instead.
- 16 proof links this computer cannot reach (certificates, one IIT Roorkee page, the newsletter). GitHub's own link check passed on 26 Dec 2026.

## Waiting for a yes
- Push, merge and publish.
- Unused files, not deleted: `app/public/og/shopledger.png`, `app/scripts/icons/sheet.svg`, the old OS drawing (`Oz.tsx`, `oz-old.css`), `homeMotion.ts`.
