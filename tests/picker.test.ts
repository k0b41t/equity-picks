// tests/picker.test.ts — checks the fairness rules in shared/picker.ts.
// Run all tests with:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addToRound,
  newRound,
  pickNext,
  queueFromText,
  queueToText,
  removeFromRound,
  shuffle,
  type PickState,
} from "../shared/picker";

// Fake sample class (never real student data in this repo).
const CLASS = ["A", "B", "C", "D", "E", "F"];

// Picks `count` times in a row and returns who was picked, in order.
function pickMany(count: number, ids = CLASS, start: PickState = { queue: [], selected: null }) {
  let state = start;
  const picked: string[] = [];
  for (let i = 0; i < count; i++) {
    state = pickNext(state, ids);
    picked.push(state.selected!);
  }
  return { picked, state };
}

test("shuffle keeps every student exactly once", () => {
  for (let i = 0; i < 200; i++) {
    assert.deepEqual(shuffle(CLASS).sort(), CLASS);
  }
});

test("shuffle does not change the original list", () => {
  const original = CLASS.slice();
  shuffle(original);
  assert.deepEqual(original, CLASS);
});

test("shuffle gives every student a fair chance to go first", () => {
  const firsts = new Map<string, number>();
  const trials = 6000;
  for (let i = 0; i < trials; i++) {
    const first = shuffle(CLASS)[0];
    firsts.set(first, (firsts.get(first) ?? 0) + 1);
  }
  // Each should be about 1000; allow plenty of room for chance.
  for (const id of CLASS) assert.ok((firsts.get(id) ?? 0) > 800, `${id} went first too rarely`);
});

test("nobody is picked twice until everyone has been picked", () => {
  // 5 full rounds in a row.
  const { picked } = pickMany(CLASS.length * 5);
  for (let round = 0; round < 5; round++) {
    const thisRound = picked.slice(round * CLASS.length, (round + 1) * CLASS.length);
    assert.deepEqual(thisRound.slice().sort(), CLASS, `round ${round + 1} was not fair`);
  }
});

test("the last student of a round is never first in the next round", () => {
  for (let trial = 0; trial < 300; trial++) {
    const { picked } = pickMany(CLASS.length * 2);
    assert.notEqual(picked[CLASS.length], picked[CLASS.length - 1]);
  }
});

test("newRound moves the last-picked student out of first place", () => {
  // A "random" function that always returns 0 leaves the order mostly fixed,
  // which would put "A" first — newRound must move it.
  for (let i = 0; i < 50; i++) {
    const round = newRound(CLASS, "A", () => 0);
    assert.notEqual(round[0], "A");
    assert.deepEqual(round.slice().sort(), CLASS);
  }
});

test("up next is always known, even right after a round ends", () => {
  let state: PickState = { queue: [], selected: null };
  for (let i = 0; i < CLASS.length * 3; i++) {
    state = pickNext(state, CLASS);
    assert.ok(state.queue.length > 0, "queue should never be empty after a pick");
  }
});

test("a one-student class just keeps picking that student", () => {
  const { picked } = pickMany(3, ["Solo"]);
  assert.deepEqual(picked, ["Solo", "Solo", "Solo"]);
});

test("an empty class picks nobody", () => {
  assert.deepEqual(pickNext({ queue: ["X"], selected: "X" }, []), { queue: [], selected: null });
});

test("a removed student is skipped, even if they were still in the queue", () => {
  let state: PickState = { queue: ["A", "B", "C"], selected: null };
  state = removeFromRound(state, "A");
  assert.deepEqual(state.queue, ["B", "C"]);
  // Also handles the case where the class changed but the queue wasn't updated.
  const after = pickNext({ queue: ["A", "B"], selected: null }, ["B", "C"]);
  assert.equal(after.selected, "B");
});

test("removing the selected student clears the Selected display", () => {
  assert.equal(removeFromRound({ queue: ["B"], selected: "A" }, "A").selected, null);
  assert.equal(removeFromRound({ queue: ["B"], selected: "C" }, "A").selected, "C");
});

test("a student added mid-round gets a turn in the current round", () => {
  const ids = ["A", "B", "C", "D"];
  // Two picks into a round...
  let { state } = pickMany(2, ids);
  const alreadyPicked = ids.filter((id) => !state.queue.includes(id));
  // ...then "E" joins.
  state = addToRound(state, ["E"]);
  const rest: string[] = [];
  for (let i = 0; i < 3; i++) {
    state = pickNext(state, [...ids, "E"]);
    rest.push(state.selected!);
  }
  // The rest of the round is exactly the 2 unpicked students plus E.
  assert.deepEqual(
    rest.sort(),
    ids.filter((id) => !alreadyPicked.includes(id)).concat("E").sort(),
  );
});

test("saved queues survive the trip to text and back; bad text is ignored", () => {
  assert.deepEqual(queueFromText(queueToText(["A", "B"])), ["A", "B"]);
  assert.deepEqual(queueFromText("not json"), []);
  assert.deepEqual(queueFromText(null), []);
  assert.deepEqual(queueFromText('{"a":1}'), []);
  assert.deepEqual(queueFromText('["A", 5, "B"]'), ["A", "B"]);
});
