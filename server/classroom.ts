// server/classroom.ts — everything the server does with classes and students.
//
// Each function receives the database (`db`) and the signed-in teacher's ID.
// server/index.ts checks sign-in first (requireTeacher) and then calls these.
// Keeping them separate from Spacefast's wiring means tests can run them
// against a pretend database (tests/classroom.test.ts).
//
// THE MOST IMPORTANT RULE IN THIS FILE: a teacher may only see or change their
// own classes. Every function that receives a class or student ID from the
// browser looks the row up and checks its `owner` before doing anything.
// (Never trust an ID or owner sent by the browser.)
//
// How a round is saved: each student row has
//   - place: their place in this round's shuffled order (0, 1, 2, ...)
//   - done:  true once they've been picked this round
// The students still waiting ("the queue") are the ones with done = false,
// sorted by place. The class row remembers who is in the "Selected" display.
import { addToRound, pickNext, removeFromRound, shuffle, type PickState } from "../shared/picker";
import {
  MAX_CLASSES_PER_TEACHER,
  MAX_STUDENTS_PER_CLASS,
  cleanName,
  nameProblem,
} from "../shared/roster";

// ---------------------------------------------------------------------------
// Database shapes (these match the tables declared in server/index.ts).

export type ClassRow = {
  id: string;
  owner: string; // the teacher's user ID
  name: string;
  selected: string; // student ID shown in the "Selected" display, or "" for nobody
};

export type StudentRow = {
  id: string;
  owner: string; // the teacher's user ID (same as the class's owner)
  classId: string;
  name: string;
  place: number;
  done: boolean;
};

// Just the parts of Spacefast's table API we use.
type IndexRange = { eq(field: string, value: unknown): IndexRange };
type Rows<Row> = { collect(): Promise<Row[]> };
type ReadTable<Row> = {
  get(id: string): Promise<Row | null>;
  withIndex(index: string, range?: (q: IndexRange) => IndexRange): Rows<Row>;
};
type WriteTable<Row> = ReadTable<Row> & {
  insert(value: Omit<Row, "id">): Promise<Row>;
  update(id: string, patch: Partial<Omit<Row, "id">>): Promise<Row | null>;
  delete(id: string): Promise<boolean>;
};

export type ReadDb = { classes: ReadTable<ClassRow>; students: ReadTable<StudentRow> };
export type WriteDb = { classes: WriteTable<ClassRow>; students: WriteTable<StudentRow> };

// ---------------------------------------------------------------------------
// What the page receives.

export type ClassSummary = { id: string; name: string; studentCount: number };

export type ClassView = {
  id: string;
  name: string;
  students: { id: string; name: string }[]; // A–Z, for the editing screen
  selected: string | null; // name in the "Selected" display
  upNext: string | null; // name of who will be picked next
  leftThisRound: number; // students not yet picked this round
};

// ---------------------------------------------------------------------------
// Small helpers.

// A friendly error the page can show. "Not found" is used both when a class
// doesn't exist and when it belongs to someone else, so nobody can discover
// other teachers' classes by guessing IDs.
class NotFoundError extends Error {}
function notFound(what: "Class" | "Student"): Error {
  return new NotFoundError(`${what} not found. It may have been deleted — try refreshing the page.`);
}

// Looks up a class and makes sure it belongs to this teacher.
async function ownedClass(db: ReadDb, teacherId: string, classId: unknown): Promise<ClassRow> {
  if (typeof classId !== "string" || classId === "") throw notFound("Class");
  const row = await db.classes.get(classId);
  if (!row || row.owner !== teacherId) throw notFound("Class");
  return row;
}

// Looks up a student and makes sure they're in one of this teacher's classes.
async function ownedStudent(db: ReadDb, teacherId: string, studentId: unknown): Promise<StudentRow> {
  if (typeof studentId !== "string" || studentId === "") throw notFound("Student");
  const row = await db.students.get(studentId);
  if (!row || row.owner !== teacherId) throw notFound("Student");
  await ownedClass(db, teacherId, row.classId); // double-check the class too
  return row;
}

async function studentsInClass(db: ReadDb, classId: string): Promise<StudentRow[]> {
  return db.students.withIndex("by_class", (q) => q.eq("classId", classId)).collect();
}

// Cleans a name and refuses bad ones (blank, too long, looks like an ID).
function validName(raw: unknown, what: "Class" | "Student"): string {
  if (typeof raw !== "string") throw new Error(`${what} name must be text.`);
  const name = cleanName(raw);
  const problem = nameProblem(name, what);
  if (problem) throw new Error(problem);
  return name;
}

function validNames(raw: unknown): string[] {
  if (!Array.isArray(raw)) throw new Error("Expected a list of names.");
  return raw.map((name) => validName(name, "Student")).filter((name) => name !== "");
}

// Rebuilds the round (the PickState used by shared/picker.ts) from the rows.
function stateOf(cls: ClassRow, students: StudentRow[]): PickState {
  const queue = students
    .filter((s) => !s.done)
    .sort((a, b) => a.place - b.place)
    .map((s) => s.id);
  return { queue, selected: cls.selected === "" ? null : cls.selected };
}

// Saves a new round state back to the rows, only touching rows that changed.
async function saveState(db: WriteDb, cls: ClassRow, students: StudentRow[], state: PickState) {
  const placeOf = new Map(state.queue.map((id, index) => [id, index]));
  for (const s of students) {
    const index = placeOf.get(s.id);
    const done = index === undefined;
    const place = index ?? s.place;
    if (s.done !== done || s.place !== place) await db.students.update(s.id, { done, place });
  }
  const selected = state.selected ?? "";
  if (cls.selected !== selected) await db.classes.update(cls.id, { selected });
}

// ---------------------------------------------------------------------------
// Reads (used by queries).

export async function listClasses(db: ReadDb, teacherId: string): Promise<ClassSummary[]> {
  const classes = await db.classes.withIndex("by_owner", (q) => q.eq("owner", teacherId)).collect();
  const result: ClassSummary[] = [];
  for (const cls of classes) {
    const students = await studentsInClass(db, cls.id);
    result.push({ id: cls.id, name: cls.name, studentCount: students.length });
  }
  return result.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

export async function getClassView(db: ReadDb, teacherId: string, classId: unknown): Promise<ClassView> {
  const cls = await ownedClass(db, teacherId, classId);
  const students = await studentsInClass(db, cls.id);
  const nameOf = new Map(students.map((s) => [s.id, s.name]));
  const state = stateOf(cls, students);
  return {
    id: cls.id,
    name: cls.name,
    students: students
      .map((s) => ({ id: s.id, name: s.name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    selected: state.selected ? nameOf.get(state.selected) ?? null : null,
    upNext: state.queue.length > 0 ? nameOf.get(state.queue[0]) ?? null : null,
    leftThisRound: state.queue.length,
  };
}

// Same as getClassView, but answers null instead of an error when the class
// doesn't exist or isn't this teacher's. The page uses this one: a live query
// that errors would just keep loading forever, while null lets the page say
// "that class is gone". (Null reveals nothing about other teachers' classes.)
export async function findClassView(db: ReadDb, teacherId: string, classId: unknown): Promise<ClassView | null> {
  try {
    return await getClassView(db, teacherId, classId);
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

// ---------------------------------------------------------------------------
// Changes (used by mutations).

// Makes a new class, optionally with its first students. Returns the class ID.
export async function createClass(
  db: WriteDb,
  teacherId: string,
  rawName: unknown,
  rawNames: unknown = [],
): Promise<string> {
  const name = validName(rawName, "Class");
  const names = validNames(rawNames);
  const existing = await db.classes.withIndex("by_owner", (q) => q.eq("owner", teacherId)).collect();
  if (existing.length >= MAX_CLASSES_PER_TEACHER) {
    throw new Error(`You can have up to ${MAX_CLASSES_PER_TEACHER} classes. Delete one to add another.`);
  }
  if (names.length > MAX_STUDENTS_PER_CLASS) {
    throw new Error(`A class can have up to ${MAX_STUDENTS_PER_CLASS} students.`);
  }
  const cls = await db.classes.insert({ owner: teacherId, name, selected: "" });
  // The first round: everyone, in a random order.
  for (const [place, studentName] of shuffle(names).entries()) {
    await db.students.insert({ owner: teacherId, classId: cls.id, name: studentName, place, done: false });
  }
  return cls.id;
}

export async function renameClass(db: WriteDb, teacherId: string, classId: unknown, rawName: unknown) {
  const cls = await ownedClass(db, teacherId, classId);
  await db.classes.update(cls.id, { name: validName(rawName, "Class") });
}

// Deletes a class and all of its student names.
export async function deleteClass(db: WriteDb, teacherId: string, classId: unknown) {
  const cls = await ownedClass(db, teacherId, classId);
  for (const s of await studentsInClass(db, cls.id)) await db.students.delete(s.id);
  await db.classes.delete(cls.id);
}

// Adds students to a class. They join the current round at random spots,
// so they get a turn this round too.
export async function addStudents(db: WriteDb, teacherId: string, classId: unknown, rawNames: unknown) {
  const cls = await ownedClass(db, teacherId, classId);
  const names = validNames(rawNames);
  if (names.length === 0) return;
  const students = await studentsInClass(db, cls.id);
  if (students.length + names.length > MAX_STUDENTS_PER_CLASS) {
    throw new Error(
      `A class can have up to ${MAX_STUDENTS_PER_CLASS} students (this one has ${students.length}).`,
    );
  }
  const added: StudentRow[] = [];
  for (const name of names) {
    // done: true for now; saveState below gives them their real place.
    added.push(
      await db.students.insert({ owner: teacherId, classId: cls.id, name, place: 0, done: true }),
    );
  }
  const all = [...students, ...added];
  const state = addToRound(stateOf(cls, students), added.map((s) => s.id));
  await saveState(db, cls, all, state);
}

export async function renameStudent(db: WriteDb, teacherId: string, studentId: unknown, rawName: unknown) {
  const student = await ownedStudent(db, teacherId, studentId);
  await db.students.update(student.id, { name: validName(rawName, "Student") });
}

export async function removeStudent(db: WriteDb, teacherId: string, studentId: unknown) {
  const student = await ownedStudent(db, teacherId, studentId);
  const cls = await ownedClass(db, teacherId, student.classId);
  const students = await studentsInClass(db, cls.id);
  await db.students.delete(student.id);
  const remaining = students.filter((s) => s.id !== student.id);
  await saveState(db, cls, remaining, removeFromRound(stateOf(cls, students), student.id));
}

// The main event: picks the next student and saves the progress.
export async function pick(db: WriteDb, teacherId: string, classId: unknown): Promise<ClassView> {
  const cls = await ownedClass(db, teacherId, classId);
  const students = await studentsInClass(db, cls.id);
  if (students.length === 0) throw new Error("This class has no students yet. Add some first.");
  const state = pickNext(stateOf(cls, students), students.map((s) => s.id));
  await saveState(db, cls, students, state);
  return getClassView(db, teacherId, cls.id);
}
