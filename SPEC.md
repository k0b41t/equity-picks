# SPEC.md — Equity Picks

Equity Picks is a simple web app that helps teachers call on students equitably.
This file describes *what* we build. `CLAUDE.md` describes *how* we work.

> Status: **Phase 1 spec — agreed 2026-12-01.** Changes go through the teacher first.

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
- **Roster changes mid-round:** a student added mid-round joins at a random spot
  among those not yet picked (so they get a turn this round); a removed student
  simply drops out of the round.
- **Limits:** up to 100 students per class and 50 classes per teacher; names up
  to 60 characters. Names containing a long run of digits are refused as likely
  student IDs.

## Rosters and student data
- Teachers can add a class roster by:
  - **Typing or pasting** names, one per line.
  - **Uploading a CSV** file (e.g. exported from a gradebook).
  - **Downloading a CSV template** — a button that gives teachers a sample file
    showing the expected format.
  - **Importing from Google Classroom** — planned for Phase 2 (see Roadmap).
    Needs Classroom roster permission added to our Google Cloud app; Google may
    need to review the app. Only student names are
    kept from Classroom — no Google or school IDs.
- **Storage:** rosters and pick progress are saved in the app's cloud database,
  so a teacher's classes follow them to any computer.
- **Sign-in:** teachers sign in with their school **Google** account. Only
  `@orangeusd.org` accounts are allowed; anyone else is turned away, and
  signed-out visitors see no data. **Student accounts are turned away too**
  (agreed 2026-12-07): a student's school address is all digits before the @
  (e.g. `12345678@orangeusd.org`), while teachers' are names (first initial,
  then last name). They see "Equity Picks is for teachers only. Student
  accounts can't sign in." The check runs at sign-in and on every request.
  Once signed in, the header shows only **Sign out**, not the teacher's name
  (agreed 2026-12-07: the screen is projected for the class). The server enforces this, not just the page:
  it requires a Google sign-in with a verified `@orangeusd.org` email and
  refuses if the email is missing or unverified.
  Phase 1 uses **our own Google OAuth client** ("Sign in with Google" button).
  The server checks Google's ID token with Google, requires our client ID, a
  verified email and the `orangeusd.org` Workspace, then issues a signed
  session pass (12 hours) that every request must carry. Spacefast's built-in
  sign-in isn't used: it doesn't give the app a verified email, and its "Space
  users" feature isn't available to our team. Teachers need no Spacefast
  account. Phase 2 adds Classroom permission to the same Google project.
- **Each teacher sees only their own classes.** The server checks the signed-in
  teacher on every read and write; this is not automatic, so we build and test it.
- **Editing classes:** teachers can add, remove and edit student names in a
  class, rename a class, and delete a class.
- **Names only, never IDs.** Student names and student IDs must never be in the
  same list or database. The app stores only names (grouped by class) plus pick
  progress. CSV import reads names only, and the CSV template has no ID column.

## Look and feel — "ELMO" (agreed 2026-12-03)
- **Name:** shown as **ELMO** in the Look menu to match the school's ELMO
  branding (renamed from "Roll Call" on 2026-12-04). Its id is still
  `roll-call` and its file `client/themes/roll-call.ts`, so saved looks keep
  working.
- **Colors:** only El Modena's four brand colors — Dark Maroon `#4b0d13`,
  Maroon `#ac1f2c`, Gold `#fdb22d`, Light Gold `#feeac7`. No logos or mascot
  art; the look comes from color and type alone.
- **Two moods:** the **Pick** screen is a dark-maroon "stage" made for the
  projector (light-gold text, gold for action and progress). The **Classes**
  screen flips the same colors into light-gold "paper" (dark-maroon text) for
  prep work.
- **Fonts** (free, open-licensed, served from our own `fonts/` folder):
  Fraunces for names and headings, Instrument Sans for body text, JetBrains
  Mono for small labels.
- **Pick screen:** the selected name is set huge; "then …" underneath shows
  who's up next (when the toggle is on); a round gold **Pick** button; and a
  **tally** along the bottom — one mark per student, gold once they've had a
  turn this round — with "called" and "to go" counts. The tally shows no
  names.
- **Name reveal:** when a new name is picked, its letters scramble for about
  half a second before settling. Screen readers hear only the final name, and
  the effect is skipped when the computer's "reduce motion" setting is on.
  A theme can choose the **reels** reveal instead (agreed 2026-12-04, for
  Lucky Reels): each letter spins in its own slot-machine window and the
  reels stop in a random order, not left to right, all done within about
  1.8 seconds. The same screen-reader and "reduce motion" rules apply.

## Themes and decorations (agreed 2026-12-04)
- **Two small buttons at the top right** (signed in): a **Look** menu and a
  **Decorations on/off** switch.
- **Look menu:** pick one **theme** (a dropdown) and any number of
  **decorations** (pill checkboxes under season headings: Fall, Winter,
  Spring, Anytime, with a "Clear all" link). Decorations stack (e.g. snowfall
  and lights together). The panel always fits the window; on a very short
  window it scrolls inside itself, never the page. A choice applies at once and is
  saved to the teacher's account, so it follows them to any computer. Stored
  per teacher in the `looks` table: the teacher's ID, theme, and the
  decorations as text like `snowfall,twinkle-lights` (no student data). The server accepts only names from the built-in lists,
  and a teacher can read and change only their own look.
- **No scrolling (every theme):** the Pick screen and the sign-in page always
  fit the window exactly — never a vertical scrollbar, even with "up next"
  on, long names, or a short laptop screen. Sizes scale with the window's
  height as well as its width. (The Classes screen may scroll: a roster can
  be up to 100 names.)
- **Pick effects (agreed 2026-12-04):** each pick the teacher makes draws a
  fresh, empty "burst" layer on the Pick screen (`.ep-burst` in
  `client/Picker.tsx`). It is hidden unless a theme styles it, so a theme can
  play a short effect on each pick (Jackpot's fireworks and confetti). An
  effect lasts about 2 seconds, sits behind the name and buttons, never
  flashes more than 3 times a second, doesn't play when the page first opens,
  and is hidden when "reduce motion" is on.
- **Themes:** each theme is a file in `client/themes/` that can restyle both
  moods (Pick stage, Classes paper): colors, fonts, shapes. **ELMO** (id `roll-call`)
  is the default. Planned: 4–5 themes, designed one at a time with the teacher.
  **Vaporwave** (2026-12-04): a neon night city on the Pick screen (synthwave
  sun, rolling grid floor, scanlines, neon-sign names) and a pastel
  retro-computer desktop on the Classes screen; its own fonts (Tilt Neon,
  Monoton, VT323), downloaded only when the theme is in use.
  **Chalkboard** (2026-12-04): a slate board in a wooden frame with a chalk
  tray on the Pick screen (chalk-written names, a tally counted in fives with
  a slash) and a cork bulletin board of pinned index cards on the Classes
  screen; its own fonts (Kalam, Fredericka the Great).
  **Comic Book** (2026-12-04): a pop-art comic page on the Pick screen (yellow
  sunburst and halftone dots, the name in an inked panel, a caption box, a
  speech bubble, a starburst PICK! button) and a newsprint page of inked
  panels on the Classes screen; its own fonts (Bangers, Comic Neue). All
  original art: no real comic characters or publisher marks.
  **Level Up** (2026-12-04): a holographic game HUD in a virtual world on the
  Pick screen (hexagon grid, HUD corner brackets, slow scan line, a foil
  "player card" for the name, a hexagon Pick button, an XP-bar tally) and a
  bright character-select menu on the Classes screen; its own fonts
  (Orbitron, Press Start 2P). Original design, no references to any film or
  game.
  **Blueprint** (2026-12-04): an architectural drawing on the Pick screen
  (drafting grid, drawing border, title-block header, hand-lettered name with
  a dimension line, a section-marker Pick button, a numbered scale-bar tally,
  and faint drawings: center lines, an isometric cube with hidden lines, a
  stenciled gear, a stencil template, a north arrow, a leader note) and a
  drafting table of numbered sheets on the Classes screen; its own font
  (Architects Daughter).
  **Neon Coast** (2026-12-04): a tropical neon city at sunset on the Pick
  screen (sunset sky, Art Deco skyline with neon trim and lit windows, ocean
  with sun streaks, palm silhouettes, a neon-sign Pick button, a text-message
  "then", neon-pill tally) and pastel Art Deco "Ocean Drive by day" on the
  Classes screen; its own fonts (Anton, Pacifico). Original design: no game
  logos, names or artwork. Its Pick-screen background is the teacher's own
  sunset image (`backgrounds/neon-coast.webp`, 1920×1080 WebP, ~155 KB),
  downloaded only while the theme is in use. Background images for themes
  live in `backgrounds/`: 16:9, WebP, under ~300 KB, calm where the name
  card and Pick button sit.
  **Midnight Library** (2026-12-04): the calm theme. A quiet reading room at
  night on the Pick screen (the teacher's own image of dark shelves, a rainy
  arched window with the moon and a green banker's lamp,
  `backgrounds/midnight-library.webp`, ~118 KB): gold-foil name lettering, a
  checkout-card "then", a brass "date due" stamp Pick button, and book spines
  on a shelf as the tally. The Classes screen is a card catalog (cream catalog
  cards, oak drawer fronts with brass label holders). Its own fonts (Playfair
  Display, Courier Prime). Only the stamp's soft glow moves, and it stops with
  "reduce motion".
  **Jackpot!** (2026-12-04): the loud theme. A game show grand finale on the
  Pick screen (the teacher's own cartoon stage image,
  `backgrounds/jackpot.webp`, ~290 KB, plus two slowly sweeping spotlights):
  the name on a marquee sign whose bulbs chase around it, a podium-nameplate
  "then", a red buzzer Pick button on a turning prize wheel, and a strand of
  party-colored bulbs as the tally. Each pick sets off fireworks, confetti
  and a gold ring from the buzzer (the pick-effects layer above). The Classes
  screen is backstage (sunburst wall, contestant entry cards, prize tiles).
  Its own fonts (Bungee, Lilita One). Nothing blinks; "reduce motion" stops
  all movement.
  **Lucky Reels** (2026-12-04, a student's idea): the front of a vintage
  arcade slot machine, drawn in code (red quilted cabinet, marquee bulbs).
  The name sits in a chrome reel window and spins in with the reels reveal
  (above). The Pick button is the machine's lever (it pulls down while a pick
  is on its way, never mid-click), "then" is a paper ticket, and the counts
  are red LED displays. The Classes screen is an arcade game room. Arcade and
  carnival only: no money, chips or betting. Its own font (Alfa Slab One),
  plus Lilita One and VT323 shared with other themes.
- **Decorations (13):** none ticked means no decorations. They sit behind
  everything on both screens, never cover the name or buttons, are hidden
  from screen readers, never flash (every cycle 2 s or longer), use at most
  about 40 moving pieces each, and hold still when "reduce motion" is on.
  Their colors are **fixed, not taken from the theme**, so they look right in
  any theme. Friendly only: nothing violent or scary, no faces on pumpkins,
  no fangs. No on/off dates: the teacher picks and they stay.
  - **Fall:**
    - *Falling leaves* (rust, orange, gold, brown, red).
    - *Pumpkin patch* (orange and cream pumpkins without faces, rocking in the
      bottom-right corner, plus one peeking in at the left edge).
    - *Bats & ghosts* (purple cartoon bats with big eyes gliding across with
      slow flaps, and smiling white ghosts floating up).
  - **Winter:**
    - *Snowfall* (white only).
    - *Twinkling lights* (just a strand of classic Christmas bulbs — red,
      green, blue, yellow, orange — on a dark green wire across the top).
    - *Paper lanterns* (red, gold and coral round lanterns swinging on strings
      from the top; no glow or flicker).
  - **Spring:**
    - *Floating hearts* (pinks, red and white, rising).
    - *Shamrocks* (three greens, tumbling down).
    - *Cherry blossoms* (pink and white petals blowing across from the left).
  - **Anytime:**
    - *Pennant banner* (felt flags in classic colors on a swagged rope across
      the top).
    - *Stars & stripes* (red, white and blue bunting across the top, behind
      any other strand, plus small drifting stars).
    - *Confetti* (party-colored squares, strips and dots; no sparkle).
    - *Graduation caps* (black caps with gold tassels tossed up in slow arcs
      from the bottom corners).
- **Decorations on/off switch:** turns decorations off on this computer only
  (remembered on the device, like Omega Assessment's). Hidden when no
  decorations are ticked.
- **Sign-in page:** shows the look this computer showed last.

## Classroom requirements
- The app will be used live in class, often projected: large, high-contrast,
  readable text (nothing smaller than 12pt), usable without a mouse where possible.
- Accessibility matters: good color contrast, never rely on color alone, and
  support screen readers with proper labels.
- It must work on school laptops and Chromebooks in a current browser.

## Tech stack
- **Hosting and back end:** **Spacefast**, using its **Zero** runtime for the
  database and server handlers. Sign-in is our own Google OAuth client; the
  session-signing key is the Spacefast secret variable
  `EQUITY_PICKS_SESSION_SECRET` (never in the repo; changing it signs everyone out).
- **Language and libraries (set by Zero):** TypeScript; the page is built with
  Preact components; layout uses Tailwind classes, and the Roll Call look
  (colors, fonts, screens) lives in one commented stylesheet,
  `client/themes/` (Roll Call is the base, `roll-call.ts`). No extra build tools — Spacefast compiles everything on publish.
  Screens use our own large-text building blocks (`client/ui.tsx`) where the
  kit's text is smaller than 12pt.
- **Runtime status (2026-12-03):** Spacefast has deprecated Zero 0.8 in favor of
  SpacePress. Live apps keep running, and new versions were still accepted on
  2026-12-03, but Spacefast says Zero 0.8 is closing to new versions. SpacePress
  is a waitlist-only Labs beta for our team, so Phase 1 ships on Zero.
  **Update 2026-12-07:** Spacefast's apps can now also run on **Workers**
  (plain TypeScript routes with SQL access to the Space's database), which
  fits our code better than SpacePress. The move is planned in
  `docs/runtime-move-plan.md` (recommended: Workers; the teacher confirms in
  step 1). Pushes still built on 2026-12-07.
- **Tests:** `npm test` runs the automated tests in `tests/` (fairness rules,
  per-teacher ownership checks, CSV import).
- Still a single-page app, kept simple and well commented.
- **Source code:** GitHub repo `k0b41t/equity-picks`.

## Deployment workflow
1. Claude writes code and commits it to `main` on GitHub.
2. The repo is connected to a Spacefast Space; each push to `main` builds and
   publishes automatically.
3. The Space is served at **equitypicks.omegabluecs.com**, a subdomain of the
   teacher's website, omegabluecs.com.
- The website is hosted at **GreenGeeks**, which also runs its DNS
  (nameservers `ns1/ns2.greengeeks.net`). The subdomain's DNS records are added
  in GreenGeeks cPanel → **Zone Editor**; the main site stays on GreenGeeks.
## Roadmap
1. **Phase 1:** the picker, Google sign-in, cloud storage, and rosters by typing,
   pasting or CSV upload (with a downloadable template), live at
   equitypicks.omegabluecs.com.
2. **Phase 2 (committed):** import rosters from Google Classroom. Starts as soon
   as Phase 1 is working.
3. **Move off Zero 0.8** before it stops accepting new versions: see
   `docs/runtime-move-plan.md` (Workers recommended over SpacePress).

## Out of scope (for now)
- Grading, attendance, or tracking how students answered.
- Student logins — only teachers (`@orangeusd.org` Google accounts) use the app.
- A special skip/absent feature — the teacher just picks again.
- Picking groups or teams.
