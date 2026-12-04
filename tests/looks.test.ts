// tests/looks.test.ts — checks server/looks.ts (the Look menu's saved choice)
// against a pretend database: defaults, saving, refusing made-up values, and
// one teacher never touching another's look.
// Run all tests with:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import * as looks from "../server/looks";
import type { LookRow, LooksDb } from "../server/looks";
import { DEFAULT_LOOK, cleanLook } from "../shared/looks";

// A tiny in-memory stand-in for the looks table.
function fakeDb() {
  const rows = new Map<string, LookRow>();
  let next = 1;
  const db: LooksDb = {
    looks: {
      withIndex(_index, range) {
        const filters: [string, unknown][] = [];
        const q: any = { eq: (field: string, value: unknown) => (filters.push([field, value]), q) };
        range?.(q);
        return {
          async collect() {
            return [...rows.values()].filter((r) => filters.every(([f, v]) => (r as any)[f] === v)).map((r) => ({ ...r }));
          },
        };
      },
      async insert(value) {
        const row = { ...value, id: `look${next++}` };
        rows.set(row.id, row);
        return { ...row };
      },
      async update(id, patch) {
        const row = rows.get(id);
        if (!row) return null;
        Object.assign(row, patch);
        return { ...row };
      },
    },
  };
  return { db, rows };
}

const ALICE = "teacher-alice";
const BOB = "teacher-bob";

test("a teacher who never chose gets the default look", async () => {
  const { db } = fakeDb();
  assert.deepEqual(await looks.getLook(db, ALICE), DEFAULT_LOOK);
});

test("saving a look stores it, and saving again updates the same row", async () => {
  const { db, rows } = fakeDb();
  await looks.setLook(db, ALICE, { theme: "vaporwave", decorations: ["snowfall"] });
  assert.deepEqual(await looks.getLook(db, ALICE), { theme: "vaporwave", decorations: ["snowfall"] });
  await looks.setLook(db, ALICE, { theme: "roll-call", decorations: [] });
  assert.deepEqual(await looks.getLook(db, ALICE), { theme: "roll-call", decorations: [] });
  assert.equal(rows.size, 1);
});

test("decorations stack, in menu order, with no repeats", async () => {
  const { db, rows } = fakeDb();
  await looks.setLook(db, ALICE, { theme: "roll-call", decorations: ["falling-leaves", "snowfall", "snowfall"] });
  assert.deepEqual(await looks.getLook(db, ALICE), { theme: "roll-call", decorations: ["snowfall", "falling-leaves"] });
  assert.equal([...rows.values()][0].decoration, "snowfall,falling-leaves");
});

test("made-up themes or decorations are refused and nothing is saved", async () => {
  const { db, rows } = fakeDb();
  await assert.rejects(looks.setLook(db, ALICE, { theme: "hacker", decorations: [] }), /theme/);
  await assert.rejects(looks.setLook(db, ALICE, { theme: "roll-call", decorations: ["snowfall", "<script>"] }), /decoration/);
  await assert.rejects(looks.setLook(db, ALICE, { theme: "roll-call", decorations: "snowfall" }), /decoration/);
  await assert.rejects(looks.setLook(db, ALICE, null), /theme/);
  assert.equal(rows.size, 0);
});

test("one teacher's look never changes another's", async () => {
  const { db } = fakeDb();
  await looks.setLook(db, ALICE, { theme: "vaporwave", decorations: ["twinkle-lights"] });
  await looks.setLook(db, BOB, { theme: "roll-call", decorations: ["snowfall"] });
  assert.deepEqual(await looks.getLook(db, ALICE), { theme: "vaporwave", decorations: ["twinkle-lights"] });
  assert.deepEqual(await looks.getLook(db, BOB), { theme: "roll-call", decorations: ["snowfall"] });
});

test("older or broken saved values still read sensibly", () => {
  // Saved before stacking: one name, or "none".
  assert.deepEqual(cleanLook({ theme: "roll-call", decoration: "snowfall" }), { theme: "roll-call", decorations: ["snowfall"] });
  assert.deepEqual(cleanLook({ theme: "roll-call", decoration: "none" }), DEFAULT_LOOK);
  // A removed decoration (Light glints) just disappears, others stay; a
  // removed theme (Daylight) falls back to Roll Call.
  assert.deepEqual(cleanLook({ theme: "daylight", decoration: "light-glints,snowfall" }), { theme: "roll-call", decorations: ["snowfall"] });
  assert.deepEqual(cleanLook({ theme: "retired-theme", decoration: 42 }), DEFAULT_LOOK);
  assert.deepEqual(cleanLook(undefined), DEFAULT_LOOK);
});
