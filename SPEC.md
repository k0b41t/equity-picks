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

### Open questions
- What happens when the list runs out (start a new shuffle automatically, or wait
  for the teacher)?
- How does the teacher skip an absent student, or put a student back?
- Should a class's progress be remembered if the page is closed or refreshed?

## Rosters and student data
_TBD_ — where student names are stored (teacher's device, cloud database, etc.)
and who can see them.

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
