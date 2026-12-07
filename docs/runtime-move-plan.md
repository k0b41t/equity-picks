# Plan: moving Equity Picks off Zero 0.8

Written 2026-12-07. Status: **planned, not started.** Do the decorations work
first, then come back to this. Each step below gets the teacher's go-ahead
before it starts (CLAUDE.md: structural changes are planned first).

## Why this has to happen

Equity Picks runs on Spacefast's **Zero 0.8** app runtime
(`runtime: { kind: "zero" }` in `spacefast.config.ts`, the `capsule()` in
`server/index.ts`). Spacefast has deprecated it and is closing it in stages
(guide: https://spacefast.com/docs/guides/zero-migration/):

- **Closed to new Spaces:** already happened. Doesn't affect us.
- **Closed to new versions:** a push would then be refused with
  `zero_upgrade_required`. **This is the one that matters.** When it reaches
  our Space, the live site keeps working, but no change of any kind can be
  published until the move is done.
- **What keeps working regardless:** the live site, rollbacks to older
  versions, and changes to settings and secrets.

As of 2026-12-07 pushes still build (last build `bld_cb07f56e…`, 1:38 PM).
**Warning sign:** if a build ever fails with `zero_upgrade_required` or
`lane_deprecated`, this plan becomes urgent.

## What teachers will notice

Ideally nothing. Same address, same screens, same themes, same classes and
students. At most, everyone signs in again once after the switch.

## The choice: where the server code goes

Spacefast now offers two homes for app code. **Recommended: Workers.**

| | **Workers** (recommended) | **SpacePress** |
| --- | --- | --- |
| What it is | Plain TypeScript web routes in `functions/`, with SQL access to the Space's database (`env.DB`) | Spacefast's full-stack layer, compiled to WordPress/PHP |
| Fit for our code | Close. Our server logic is plain TypeScript already, so most of it moves as is. | Rewrite into SpacePress's own `query()`/`mutation()`/`table()` style |
| Sign-in | Keep our own Google sign-in and session passes, unchanged | Built around "Sign in with Spacefast"; our Google sign-in would need reworking |
| Availability | Generally available | **Labs only:** must be turned on in team settings |
| Page (client) | Stays Preact; we add a small build step (Vite) | Moves to SpacePress TSX pages |

**Decision for the teacher (step 1):** confirm Workers.

## Inventory: what has to move

Everything outside the server and its connection to the page stays as is:
themes, decorations, the Look menu, fonts, backgrounds, `shared/`, the reels,
and the pick and roster logic.

- **Database:** 3 tables, `classes`, `students` and `looks` (`server/index.ts`).
  They hold names only, no student IDs. Small: a few classes per teacher.
- **Server functions:** 1 action (`signIn`), 4 reads (`me`, `myClasses`,
  `classView`, `myLook`), 9 writes (`createClass`, `renameClass`,
  `deleteClass`, `addStudents`, `renameStudent`, `removeStudent`, `pick`,
  `setLook`) and one health check (`/api/status`).
- **The database calls the logic uses:** only get, insert, update, delete,
  and "list by owner/class" (in `server/classroom.ts` and `server/looks.ts`).
  A small adapter that does those 5 things in SQL lets that logic move almost
  untouched.
- **Signing passes:** `ctx.crypto.hmacSha256` / `timingSafeEqual` with the
  secret `EQUITY_PICKS_SESSION_SECRET`. Workers have the standard Web Crypto
  API and environment secrets, so this is a small swap.
- **Page ↔ server:** `client/api.ts` (`createClient` from
  `@spacefast/zero/client`), used in about 16 places via `useQuery` and
  `useMutation`. Today's reads **update live by themselves**. After the move,
  reads are fetched, and fetched again after each change. That's fine here:
  one teacher uses a class at a time.
- **Build:** Zero currently compiles the page, including Tailwind. After the
  move: Vite + the Tailwind Vite plugin, with Spacefast running the build.

## Steps (each one is its own commit, or set of commits)

**1. Decide and prove it works (scratch Space, nothing live).**
- Teacher confirms Workers.
- In a separate throwaway Space, prove the 5 unknowns:
  - a static Preact page and `functions/` routes can run side by side;
  - tables can be created and used through `env.DB`;
  - a write-only secret can be read in a Worker;
  - Web Crypto HMAC works there;
  - the Google sign-in token check works from a Worker.
- Write down anything that differs from this plan here before going on.

**2. Page build.** Add Vite (+ Preact and Tailwind plugins), pinned exactly.
The page builds to `dist/` and looks identical. Check with the harness
screenshots and the no-scrolling measurements in all ten themes.

**3. Server routes.**
- `functions/api/[name].ts`: one POST route that runs the matching function
  (the same names as today).
- `server/db-sql.ts`: the 5-operation database adapter.
- `server/schema.sql`: the three tables.
- `server/classroom.ts`, `looks.ts`, `google.ts`, `session.ts` and
  `access.ts` keep their logic; only how they reach the database and crypto
  changes.

**4. Page ↔ server.** Replace `client/api.ts` with a small fetch client that
keeps the same function names, plus a "refresh after change" for the reads.
The screens' code barely changes.

**5. Tests.**
- Keep all 57 existing tests passing (their pretend database switches to the
  adapter).
- Add tests for the adapter and the route (unknown names refused, every write
  needs a valid pass, student accounts refused).

**6. Try it on a preview.**
- Publish to a Spacefast preview channel. Each preview gets its own throwaway
  database, so live data is never touched.
- Teacher checks: sign in, make a class, pick, edit, themes, decorations,
  sign out, student account refused.

**7. Move the data.**
- Export the live Zero tables (`sf db export` or the database export API) to a
  JSON backup. **Keep the backup** (not in the repo: it has student names).
- Import it into the new tables, then check that the row counts match per
  table.
- Do this at a time with no classes (evening or weekend).

**8. Switch over.**
- Publish to the live Space, and check sign-in and one class right away.
- Rollback limit: once the Space publishes the new runtime, **old Zero
  versions are retired** (`zero_legacy_retired`), so "roll back" means fixing
  forward. That's why steps 6–7 come first.

**9. Paperwork.** Update the SPEC tech-stack section, `CLAUDE.md`
(commands), `claude/HANDOFF.md` and the decision log. Remove
`@spacefast/zero` and the `runtime: { kind: "zero" }` block.

## Risks and how they're handled

- **Data loss in the move:** JSON backup first, row-count check after, and
  Spacefast's own automatic database backups.
- **Pushes refused before we're ready:** the live site keeps working; only
  updates pause. Start at step 1 as soon as this plan comes up again.
- **Students' names leaving the school system:** the backup stays on the
  teacher's computer or school Drive, never in GitHub.
- **Something on the page looks different:** the same screenshot and
  measurement checks as every theme change.
- **Effort:** roughly 2–3 working sessions (step 1 is the unknown).

## Open questions to settle in step 1

- Does the new runtime use the same database the Zero tables live in, or a
  fresh one? (This decides whether step 7 is an import or just a rename.)
- How do tables get created for Workers? A setup migration, or
  `sf db console` once?
- Does the custom domain need anything when the runtime changes?
