# CLAUDE.md — How we work on Equity Picks

Equity Picks is a simple web app that helps teachers call on students equitably.
This file sets the rules of our collaboration. `SPEC.md` describes *what* we build;
this file describes *how* we build it. If they ever conflict, ask before acting.

## Source of truth
- GitHub (`k0b41t/equity-picks`) is the source of truth. Pull before starting work.
- `SPEC.md` defines the project's goals and features. Don't build features that
  aren't in the spec — propose adding them to the spec first.
- When a decision changes the spec, update `SPEC.md` in the same piece of work.

## Git workflow
- Commit directly to `main` (no branches or pull requests).
- Make **one commit per component or logical change** — never bundle unrelated
  changes — so any single piece can be reverted with `git revert` on its own.
- Commit messages: a short imperative summary line (e.g. `Add class roster import`),
  then a blank line and a sentence or two on *why* if it isn't obvious.
- Never force-push, rewrite history, or delete files without asking first.
- After each push, report the commit(s) made so the teacher can find them later.

## When to ask vs. just do it
- **Small changes** (bug fixes, wording, styling tweaks, doc updates): just do it,
  then summarize what changed.
- **New features, new files/folders, structural changes, or new dependencies**:
  post a short plan first and wait for an OK.
- If a request is ambiguous, ask one clear question rather than guessing.

## Code style
- Keep it simple. Prefer plain, readable code over clever code. Avoid adding
  libraries, frameworks, or build steps unless the spec calls for them.
- The tech stack is decided in `SPEC.md`.
- Comment generously in plain language: explain *what each section does and why*,
  so the teacher can read and maintain the code without Claude.
- After each change, give a brief plain-language explanation of how it works.

## Classroom requirements
- The app will be used live in class, often projected: large, high-contrast,
  readable text (nothing smaller than 12pt), usable without a mouse where possible.
- Accessibility matters: good color contrast, never rely on color alone, and
  support screen readers with proper labels.
- It must work on school laptops and Chromebooks in a current browser.

## Student privacy
- Never commit real student names, rosters, or any student data to the repo.
  Use clearly fake sample data for testing (e.g. "Student A", "Student B").
- Keep student data on the teacher's device or in a private store described in
  `SPEC.md` — never in public files.

## Testing
- Before committing, check that the app actually runs and the changed feature
  works. Say what was tested and how.
- Don't mark anything done if it's broken or untested — say what's left instead.
