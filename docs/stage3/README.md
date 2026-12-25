# Stage 3 report (25 Dec 2026)

Before = `main` at d3876ae (Stage 2). After = `feat/r1-stage3-pages`. Both built locally with `BASE_PATH=/`.

## Before and after pictures
`compare-<page>-390.jpg` and `compare-<page>-1280.jpg` for About, AI Lab, Recruiter, Product Thinking and
CareConnect. Full pages, before on the left, after on the right, at the same scale. Heights in the labels are
full-page heights, footer included.

| Page | 390 px before → after | 1280 px before → after |
|---|---|---|
| About | 11,004 → 6,821 | 7,533 → 4,623 |
| AI Lab | 8,783 → 6,169 | 5,044 → 3,907 |
| Recruiter | 7,280 → 6,227 | 3,882 → 3,450 |
| Product Thinking | 10,034 → 8,004 | 5,753 → 5,005 |
| CareConnect | 16,242 → 6,579 | 11,475 → 4,251 |

## Lighthouse mobile (local build, default throttling, median of 3 runs)
| Page | Before | After |
|---|---|---|
| Home `/` | 99 | 99 (after a re-run; the first set was 97, with one run at 93) |
| Work `/projects` | 100 | 99 |
| Experience | 99 | 99 |
| Skills | 86 (about 500 ms blocked main thread) | 100 (full library is now built only when opened) |
CLS 0 on every run. The live site can differ: local runs have no CDN and no HTTP/2.

## Text styles and fonts (1280 px, every visible family/size/weight)
| Page | Stage 1 | Stage 2 (main) | Stage 3 |
|---|---|---|---|
| Home | 32 styles, 87 KB | 10, 62 KB | 10, 62 KB |
| Experience | 18, 87 KB | 8, 23 KB | 8, 23 KB |
| Work | 18, 102 KB | 8, 23 KB | 8, 23 KB |
| About | not measured | 9, 23 KB | 10, 62 KB (the story uses Newsreader on paper) |
| Skills | not measured | 8, 23 KB | 8, 23 KB |

## Layout rules (3.4), checked in the browser at 1280 and 390 px on 13 main pages
No card inside a card, and at most one row of equal cards per page. Numbers appear only for real steps (the loops,
the timeline, Recruiter's ordered proofs). Facts are in thin-line lists.

## Not checked
- Firefox and WebKit: this container cannot download those browsers (the download host is blocked).
- 3.2 "See how it was made": needs real, dated pictures from Gaurav.
