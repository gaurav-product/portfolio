---
name: "gauravos-build-plan"
description: "Plan any build before code: Aaroh, portfolio, Lovable, Supabase, GitHub Pages. Use for \"build X\", \"add a feature\", \"implement\", \"fix this bug properly\", \"plan the build\" or any repo change. Covers branch setup, small tasks with exact files, tests written first and pass checks. Use instead of engineering:system-design for apps."
---

# build plan

No code, Lovable prompt or SQL until this plan exists and the author has approved it. For an app, this comes before engineering:system-design or engineering:architecture; use those only for a design question inside one task. A plan is only good if someone with no context could follow it and know when each step is done.

## 1. Confirm the input

- Start from a decision: a research-to-decision-brief result, a PRD (pm-prd), user stories (pm-user-stories) or a clear request from the author.
- If there is no decision yet, stop and run research-to-decision-brief or brainstorm first. Ask one question at a time until the goal, the user and what "done" means are all clear.
- Write the goal in one line, list the non-goals, and note any health-claim or privacy surface (if there is one, flag it for healthcare-product-research).

## 2. Read the current state

- GitHub repo: the file tree, the README, existing tests and the last deploy commit.
- Lovable project: get_project, plus list_files or read_file for the parts this touches.
- Supabase: list_tables and get_advisors for affected tables.
- Record what is already there so the plan does not rebuild it.

## 3. Set up the branch

- Repo work happens on a new branch named `feat/<short-name>` or `fix/<short-name>`, never on main.
- Before writing anything, run the existing tests (or the smoke checks from build-release-qa if there are no tests) and record the baseline. If the baseline is already broken, report it and stop; do not build on a broken base.
- Lovable work: note the current version so it can be restored, and use drafts (create_draft) when they are available.

## 4. Write the plan

Break the work into tasks of 2 to 15 minutes each. For every task:

```
Task N: [one-line outcome]
Files: [exact paths to create or change]
Test first: [the test or check written before the change, and what failing looks like]
Change: [what to do]
Done when: [the exact command, URL or click path, and the result that counts as a pass]
Risk: [what this could break]
```

Rules:
- Write the test or check before the change, run it and confirm it fails, then make the change and confirm it passes (red, green, then clean up).
- For UI work without a test runner, the check is a browser step at 390, 768 and 1280 pixels with an expected result.
- For Supabase, include the migration SQL and the row-level-security policy as text in the task. Do not run them; running SQL waits for the author's approval.
- No task should depend on something a later task creates.
- Mark any assumption as ASSUMPTION and anything unverified as NOT VALIDATED.

## 5. Approval and execution

- Show the author the plan and wait for approval before executing anything.
- Execute one task at a time. After each task, run its "done when" check and compare the result with the plan. Fix any drift before moving on.
- If Superpowers is installed in Claude Code, hand the approved plan to it for execution; this plan is written in a format it can follow.

## 6. Hand off

When every task passes, run build-release-qa. Merging, pushing to main, deploying, publishing and running SQL all wait for the author's explicit approval.

Save the plan to the repo as `docs/plans/YYYY-MM-DD-<short-name>.md`.