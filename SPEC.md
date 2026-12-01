# SPEC.md — Equity Picks

Equity Picks is a simple web app that helps teachers call on students equitably.
This file describes *what* we build. `CLAUDE.md` describes *how* we work.

> Status: draft — sections marked _TBD_ will be filled in as we decide them.

## Goals
- A single-page web app that lets teachers easily call on students at random.
- Fairness: no student is picked again until every other student in the class
  has been picked.

## How picking works
- The teacher selects a class from a **dropdown**.
- The app shuffles that class's roster into a random order.
- Each pick takes the next name off the shuffled list and shows it in the
  **"selected" display**, until the list is empty.
- **"Up next" display (optional):** shows who will be picked next.
  A **toggle** on the page turns it on and off.

- **When the list runs out**, the app automatically reshuffles and starts a new
  round. The last student picked should not be first in the new round.
- **Absent or not-ready students:** the teacher simply skips them by picking
  again. No special skip feature; a skipped student counts as picked.
- **Progress is remembered** per class: closing or refreshing the page continues
  where the class left off, so fairness carries across days.

## Rosters and student data
- Teachers can add a class roster by:
  - **Typing or pasting** names, one per line.
  - **Uploading a CSV** file (e.g. exported from a gradebook).
  - **Possibly, later:** pulling the roster from **Google Classroom**. This needs
    Google sign-in and affects the tech stack and privacy, so it is not in v1
    unless we decide otherwise.
- _TBD:_ where rosters and progress are stored (this browser only, or a cloud
  account so they follow the teacher between computers) and who can see them.

## Classroom requirements
- The app will be used live in class, often projected: large, high-contrast,
  readable text (nothing smaller than 12pt), usable without a mouse where possible.
- Accessibility matters: good color contrast, never rely on color alone, and
  support screen readers with proper labels.
- It must work on school laptops and Chromebooks in a current browser.

## Tech stack
_TBD_

## Out of scope (for now)
_TBD_
