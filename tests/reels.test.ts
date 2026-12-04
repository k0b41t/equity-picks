// tests/reels.test.ts — checks client/reels.ts, the planner for the
// slot-machine "reels" name reveal used by the Lucky Reels theme.
// Run all tests with:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { REEL_FIRST_STOP_MS, REEL_LAST_STOP_MS, lastStop, planReels } from "../client/reels";

// A repeatable "random" source so the tests always see the same plan.
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

test("the plan spells the name, word by word", () => {
  const plan = planReels("Mary-Jo  O'Neil", true, seeded(1));
  const words = plan.map((word) => word.map((cell) => cell.char).join(""));
  assert.deepEqual(words, ["Mary-Jo", "O'Neil"]);
});

test("letters spin, punctuation stays still", () => {
  const plan = planReels("Mary-Jo", true, seeded(2)).flat();
  const hyphen = plan.find((cell) => cell.char === "-");
  assert.equal(hyphen?.spins, false);
  assert.equal(hyphen?.stopMs, 0);
  assert.equal(hyphen?.strip.length, 0);
  for (const cell of plan.filter((c) => c.char !== "-")) {
    assert.equal(cell.spins, true);
    assert.ok(cell.strip.length > 0);
  }
});

test("every reel stops at its own time, within the reveal", () => {
  const reels = planReels("Student Name", true, seeded(3))
    .flat()
    .filter((cell) => cell.spins);
  const stops = reels.map((cell) => cell.stopMs);
  assert.equal(new Set(stops).size, stops.length, "no two reels stop together");
  for (const stop of stops) {
    assert.ok(stop >= REEL_FIRST_STOP_MS && stop <= REEL_LAST_STOP_MS);
  }
});

test("reels don't simply stop left to right", () => {
  // Over a few names, at least one plan must stop out of order.
  const outOfOrder = [4, 5, 6, 7].some((seed) => {
    const stops = planReels("Alexandra", true, seeded(seed))
      .flat()
      .map((cell) => cell.stopMs);
    return stops.some((stop, i) => i > 0 && stop < stops[i - 1]);
  });
  assert.ok(outOfOrder);
});

test("the reveal ends at the last stop, even for one letter", () => {
  assert.equal(lastStop(planReels("Alexandra", true, seeded(8))), REEL_LAST_STOP_MS);
  assert.equal(lastStop(planReels("Q", true, seeded(9))), REEL_LAST_STOP_MS);
});

test("the still version has letters in windows but nothing spinning", () => {
  const plan = planReels("Student A", false).flat();
  assert.ok(plan.every((cell) => cell.stopMs === 0 && cell.strip.length === 0));
  assert.equal(lastStop(planReels("Student A", false)), 0);
});
