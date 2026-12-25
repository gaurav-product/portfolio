---
name: "build-release-qa"
description: "Run pre-release QA for builds - the portfolio site, Aaroh prototypes and other Lovable, Supabase or GitHub Pages apps - covering what changed, functional smoke tests, mobile and desktop layout, accessibility, performance, SEO metadata, Supabase security advisors, exposed secrets, Sentry errors and honest content, ending in a go or no-go report. Use whenever the author is about to deploy, publish, merge, share a prototype link, or asks \"is this ready\", \"test my site\", \"QA this build\" or \"check before launch\". Never deploys on its own."
---

# Product build and release QA

A release report is only useful if every line is something you checked. Mark anything you could not check as "Not checked" with the reason, never as passed.

## 1. Scope the change

- Lovable projects: get_project, then list_edits or get_diff for the messages since the last release.
- GitHub repos: the diff between the last release tag or deploy commit and HEAD.
- Write two lines on what changed and what could break because of it.
- If a build plan exists (gauravos-build-plan, in `docs/plans/`), re-run every task's "done when" check and record the result. A task that no longer passes is a Major finding.

## 2. Run the checks

| Area | How to check |
| --- | --- |
| Loads | Fetch the live or preview URL; confirm the page renders and the title is right |
| Functional | In the browser: main navigation, every primary button, forms, external links; read console errors |
| Layout | Widths 390, 768 and 1280 pixels: no horizontal scroll, no overlapping or cut-off text |
| Accessibility | Text contrast (brand off-white #F4F7F4 and neon green #B7FF35 on obsidian #080B09 both pass; check any new colour pair), alt text, keyboard focus order, heading order |
| Performance | Core Web Vitals on mobile and desktop via PageSpeed Insights (pagespeed.web.dev) for a live URL, or `npx lighthouse <url>` for a preview: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (Google's "good" thresholds). Default budgets, adjustable per project: total page weight ≤ 1.5 MB, JavaScript ≤ 300 KB compressed, no image over 300 KB, fonts preloaded and subset. Also flag oversized images, render-blocking scripts and layout shift from late-loading fonts or images without width and height |
| Metadata | Title, description, Open Graph image, favicon, canonical URL |
| Security | Supabase get_advisors (security and performance); row-level security on every table holding user data; no service-role key, secret API key or private token in client code |
| Monitoring | Sentry issues since the last release, when the app reports to Sentry |
| Content honesty | Run the evidence-claims-auditor skill on changed copy; check status labels |

Record the Core Web Vitals numbers and budget results in the report, so the next release can be compared with this one. A metric in the "poor" range (LCP over 4 s, INP over 500 ms or CLS over 0.25) on the main page is a Major finding.

## 3. Decide

- **No-go:** any Critical finding: broken primary flow, exposed secret, missing row-level security on user data, a fabricated claim.
- **Go with fixes:** Major findings with a named owner and date.
- **Go:** Minor findings only.

## 4. Handle review feedback

When review comments come in (from the author, a code-review run or another reviewer), check each one against the code and the plan before acting on it:

- **Correct:** fix it, and add a test or check that would have caught it.
- **Unclear:** ask one specific question instead of guessing.
- **Wrong or out of scope:** say why, with evidence (file, line, test result). Do not make a change just because a reviewer suggested it, and do not agree without checking.

List every comment with its outcome: Fixed, Asked, or Declined with reason.

## 5. Finish the branch

After a Go verdict, run the tests one final time, then offer the author these options and wait for their choice:

1. Merge into main
2. Open a pull request (draft the title and description; the author approves before it is created)
3. Keep the branch for later
4. Discard the branch (confirm first, since it cannot be undone)

After a merge or a discard, delete the local branch and remove any worktree. Never push, merge or delete a branch without the author's explicit yes.

## 6. Report and act

```
Release: [project] [date]. Verdict: Go, Go with fixes, or No-go.
| Area | Result | Evidence | Severity | Fix |
Not checked: [item and reason]
```

Save the report in the repo's docs folder.

Deploying, publishing, merging, changing project visibility and running SQL fixes all wait for the author's explicit approval. Propose the SQL; do not execute it.