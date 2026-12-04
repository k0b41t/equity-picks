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
  await looks.setLook(db, ALICE, { theme: "daylight", decoration: "snowfall" });
  assert.deepEqual(await looks.getLook(db, ALICE), { theme: "daylight", decoration: "snowfall" });
  await looks.setLook(db, ALICE, { theme: "roll-call", decoration: "falling-leaves" });
  assert.deepEqual(await looks.getLook(db, ALICE), { theme: "roll-call", decoration: "falling-leaves" });
  assert.equal(rows.size, 1);
});

test("made-up themes or decorations are refused and nothing is saved", async () => {
  const { db, rows } = fakeDb();
  await assert.rejects(looks.setLook(db, ALICE, { theme: "hacker", decoration: "none" }), /theme/);
  await assert.rejects(looks.setLook(db, ALICE, { theme: "roll-call", decoration: "<script>" }), /decoration/);
  await assert.rejects(looks.setLook(db, ALICE, null), /theme/);
  assert.equal(rows.size, 0);
});

test("one teacher's look never changes another's", async () => {
  const { db } = fakeDb();
  await looks.setLook(db, ALICE, { theme: "daylight", decoration: "twinkle-lights" });
  await looks.setLook(db, BOB, { theme: "roll-call", decoration: "snowfall" });
  assert.deepEqual(await looks.getLook(db, ALICE), { theme: "daylight", decoration: "twinkle-lights" });
  assert.deepEqual(await looks.getLook(db, BOB), { theme: "roll-call", decoration: "snowfall" });
});

test("an old or broken saved value reads as the default", () => {
  assert.deepEqual(cleanLook({ theme: "retired-theme", decoration: 42 }), DEFAULT_LOOK);
  assert.deepEqual(cleanLook(undefined), DEFAULT_LOOK);
});
