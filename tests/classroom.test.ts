// tests/classroom.test.ts — checks server/classroom.ts against a pretend
// database that lives in memory. Most important: one teacher can never see or
// change another teacher's classes.
// Run all tests with:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import * as classroom from "../server/classroom";
import type { ClassRow, StudentRow, WriteDb } from "../server/classroom";

// ---------------------------------------------------------------------------
// A tiny in-memory stand-in for Spacefast's database tables.
function fakeTable<Row extends { id: string }>() {
  const rows = new Map<string, Row>();
  let next = 1;
  return {
    rows,
    async get(id: string) {
      const row = rows.get(id);
      return row ? { ...row } : null;
    },
    async insert(value: Omit<Row, "id">) {
      const row = { ...value, id: `row${next++}` } as Row;
      rows.set(row.id, row);
      return { ...row };
    },
    async update(id: string, patch: Partial<Omit<Row, "id">>) {
      const row = rows.get(id);
      if (!row) return null;
      Object.assign(row, patch);
      return { ...row };
    },
    async delete(id: string) {
      return rows.delete(id);
    },
    withIndex(_index: string, range?: (q: any) => any) {
      // Record the eq(field, value) filters the code asks for.
      const filters: [string, unknown][] = [];
      const q = { eq: (field: string, value: unknown) => (filters.push([field, value]), q) };
      range?.(q);
      return {
        async collect() {
          return [...rows.values()]
            .filter((row) => filters.every(([f, v]) => (row as any)[f] === v))
            .map((row) => ({ ...row }));
        },
      };
    },
  };
}

function fakeDb() {
  const classes = fakeTable<ClassRow>();
  const students = fakeTable<StudentRow>();
  return { db: { classes, students } satisfies WriteDb, classes, students };
}

// Fake teachers and fake students only.
const ALICE = "teacher-alice";
const BOB = "teacher-bob";
const NAMES = ["Student A", "Student B", "Student C", "Student D"];

// ---------------------------------------------------------------------------

test("a teacher can create a class and see it", async () => {
  const { db } = fakeDb();
  const id = await classroom.createClass(db, ALICE, "  Period 1  ", NAMES);
  assert.deepEqual(await classroom.listClasses(db, ALICE), [
    { id, name: "Period 1", studentCount: 4 },
  ]);
  const view = await classroom.getClassView(db, ALICE, id);
  assert.deepEqual(view.students.map((s) => s.name), NAMES);
  assert.equal(view.selected, null);
  assert.equal(view.leftThisRound, 4);
  assert.ok(NAMES.includes(view.upNext!));
});

test("teachers only see their own classes", async () => {
  const { db } = fakeDb();
  await classroom.createClass(db, ALICE, "Alice's class", NAMES);
  await classroom.createClass(db, BOB, "Bob's class", ["Student Z"]);
  assert.deepEqual((await classroom.listClasses(db, ALICE)).map((c) => c.name), ["Alice's class"]);
  assert.deepEqual((await classroom.listClasses(db, BOB)).map((c) => c.name), ["Bob's class"]);
});

test("a teacher cannot read or change another teacher's class or students", async () => {
  const { db, classes, students } = fakeDb();
  const aliceClass = await classroom.createClass(db, ALICE, "Alice's class", NAMES);
  const aliceStudent = [...students.rows.values()][0].id;
  const before = JSON.stringify([...classes.rows.values(), ...students.rows.values()]);

  const attempts: [string, () => Promise<unknown>][] = [
    ["view", () => classroom.getClassView(db, BOB, aliceClass)],
    ["pick", () => classroom.pick(db, BOB, aliceClass)],
    ["rename class", () => classroom.renameClass(db, BOB, aliceClass, "Hacked")],
    ["delete class", () => classroom.deleteClass(db, BOB, aliceClass)],
    ["add students", () => classroom.addStudents(db, BOB, aliceClass, ["Intruder"])],
    ["rename student", () => classroom.renameStudent(db, BOB, aliceStudent, "Hacked")],
    ["remove student", () => classroom.removeStudent(db, BOB, aliceStudent)],
  ];
  for (const [what, attempt] of attempts) {
    await assert.rejects(attempt, /not found/, `Bob should not be able to ${what}`);
  }
  // Nothing changed.
  assert.equal(JSON.stringify([...classes.rows.values(), ...students.rows.values()]), before);
});

test("the page's class lookup answers null for missing or someone else's class", async () => {
  const { db } = fakeDb();
  const aliceClass = await classroom.createClass(db, ALICE, "Alice's class", NAMES);
  assert.equal(await classroom.findClassView(db, BOB, aliceClass), null);
  assert.equal(await classroom.findClassView(db, ALICE, "nope"), null);
  assert.equal((await classroom.findClassView(db, ALICE, aliceClass))?.name, "Alice's class");
});

test("made-up or missing IDs are refused politely", async () => {
  const { db } = fakeDb();
  for (const bad of ["", "nope", undefined, 42, null]) {
    await assert.rejects(() => classroom.getClassView(db, ALICE, bad), /Class not found/);
    await assert.rejects(() => classroom.removeStudent(db, ALICE, bad), /Student not found/);
  }
});

test("picking is fair and progress is saved between picks", async () => {
  const { db } = fakeDb();
  const id = await classroom.createClass(db, ALICE, "Period 2", NAMES);
  const picked: string[] = [];
  for (let i = 0; i < NAMES.length * 3; i++) {
    const before = await classroom.getClassView(db, ALICE, id);
    const after = await classroom.pick(db, ALICE, id);
    // "Up next" really is who gets picked next.
    assert.equal(after.selected, before.upNext);
    picked.push(after.selected!);
  }
  for (let round = 0; round < 3; round++) {
    const names = picked.slice(round * 4, round * 4 + 4).sort();
    assert.deepEqual(names, NAMES, `round ${round + 1} should include everyone once`);
  }
});

test("left-this-round counts down and a new round starts automatically", async () => {
  const { db } = fakeDb();
  const id = await classroom.createClass(db, ALICE, "Period 3", NAMES);
  const counts: number[] = [];
  for (let i = 0; i < 5; i++) counts.push((await classroom.pick(db, ALICE, id)).leftThisRound);
  assert.deepEqual(counts, [3, 2, 1, 4, 3]);
});

test("picking in an empty class gives a helpful message", async () => {
  const { db } = fakeDb();
  const id = await classroom.createClass(db, ALICE, "Empty", []);
  await assert.rejects(() => classroom.pick(db, ALICE, id), /no students yet/);
});

test("students added mid-round get a turn this round", async () => {
  const { db } = fakeDb();
  const id = await classroom.createClass(db, ALICE, "Period 4", NAMES);
  const first = (await classroom.pick(db, ALICE, id)).selected!;
  await classroom.addStudents(db, ALICE, id, ["Student E"]);
  const view = await classroom.getClassView(db, ALICE, id);
  assert.equal(view.leftThisRound, 4); // 3 left + the new student
  const rest: string[] = [];
  for (let i = 0; i < 4; i++) rest.push((await classroom.pick(db, ALICE, id)).selected!);
  assert.deepEqual(
    rest.sort(),
    [...NAMES, "Student E"].filter((n) => n !== first).sort(),
  );
});

test("removing a student takes them out of the round and the display", async () => {
  const { db, students } = fakeDb();
  const id = await classroom.createClass(db, ALICE, "Period 5", NAMES);
  const picked = (await classroom.pick(db, ALICE, id)).selected!;
  const row = [...students.rows.values()].find((s) => s.name === picked)!;
  await classroom.removeStudent(db, ALICE, row.id);
  const view = await classroom.getClassView(db, ALICE, id);
  assert.equal(view.selected, null);
  assert.equal(view.students.length, 3);
  assert.ok(!view.students.some((s) => s.name === picked));
});

test("renaming and deleting work, and deleting removes the students too", async () => {
  const { db, students } = fakeDb();
  const id = await classroom.createClass(db, ALICE, "Old name", NAMES);
  await classroom.renameClass(db, ALICE, id, "New name");
  const studentId = [...students.rows.values()][0].id;
  await classroom.renameStudent(db, ALICE, studentId, "Student Q");
  const view = await classroom.getClassView(db, ALICE, id);
  assert.equal(view.name, "New name");
  assert.ok(view.students.some((s) => s.name === "Student Q"));

  await classroom.deleteClass(db, ALICE, id);
  assert.deepEqual(await classroom.listClasses(db, ALICE), []);
  assert.equal(students.rows.size, 0);
});

test("bad names are refused: blank, too long, or containing an ID", async () => {
  const { db } = fakeDb();
  await assert.rejects(() => classroom.createClass(db, ALICE, "   ", []), /can't be blank/);
  await assert.rejects(() => classroom.createClass(db, ALICE, "x".repeat(61), []), /too long/);
  await assert.rejects(
    () => classroom.createClass(db, ALICE, "Period 6", ["Student A 1234567"]),
    /student ID/,
  );
  await assert.rejects(() => classroom.createClass(db, ALICE, "Period 6", "not a list"), /list/);
  // A refused class is not half-created.
  assert.deepEqual(await classroom.listClasses(db, ALICE), []);
});

test("class size limit is enforced", async () => {
  const { db } = fakeDb();
  const many = Array.from({ length: 101 }, (_, i) => `Student ${String.fromCharCode(65 + (i % 26))}${i}`);
  await assert.rejects(() => classroom.createClass(db, ALICE, "Huge", many), /up to 100/);
  const id = await classroom.createClass(db, ALICE, "Big", many.slice(0, 99));
  await assert.rejects(() => classroom.addStudents(db, ALICE, id, ["Student X", "Student Y"]), /up to 100/);
});
