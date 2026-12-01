# SPEC.md — Equity Picks

Equity Picks is a simple web app that helps teachers call on students equitably.
This file describes *what* we build. `CLAUDE.md` describes *how* we work.

> Status: draft — sections marked _TBD_ will be filled in as we decide them.

## Goals
- **Main objective: a "Hello, World!" of the workflow.** Prove out the full
  pipeline from Claude → GitHub → Spacefast → the teacher's website. Keep the
  app itself simple so the workflow is the focus.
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
  - **Possibly, later:** pulling the roster from **Google Classroom** (not in v1).
- **Storage:** rosters and pick progress are saved in the app's cloud database,
  so a teacher's classes follow them to any computer.
- **Sign-in:** teachers sign in with **Google**. Signed-out visitors see no data.
- **Each teacher sees only their own classes.** The server checks the signed-in
  teacher on every read and write; this is not automatic, so we build and test it.
- Store only what's needed: student names grouped by class, plus pick progress.
- Before real student names go in, confirm whether the district needs to approve
  tools that store student data.

## Classroom requirements
- The app will be used live in class, often projected: large, high-contrast,
  readable text (nothing smaller than 12pt), usable without a mouse where possible.
- Accessibility matters: good color contrast, never rely on color alone, and
  support screen readers with proper labels.
- It must work on school laptops and Chromebooks in a current browser.

## Tech stack
- **Front end:** a single page in plain HTML, CSS and JavaScript.
- **Hosting and back end:** **Spacefast**, using its **Zero** runtime for the
  database, server handlers, and Google sign-in (app accounts).
- **Source code:** GitHub repo `k0b41t/equity-picks`.

## Deployment workflow
1. Claude writes code and commits it to `main` on GitHub.
2. The repo is connected to a Spacefast Space; each push to `main` builds and
   publishes automatically.
3. The Space is served on a subdomain of the teacher's website, **omegabluecs.com**.
- The website is hosted at **GreenGeeks**, which also runs its DNS
  (nameservers `ns1/ns2.greengeeks.net`). The subdomain's DNS records are added
  in GreenGeeks cPanel → **Zone Editor**; the main site stays on GreenGeeks.
- _TBD:_ the exact subdomain (e.g. `picks.omegabluecs.com`).

## Out of scope (for now)
_TBD_
