// server/index.ts — the server side of Equity Picks.
//
// Spacefast Zero runs this code on its servers. It declares:
//   - schema:    the database tables (classes and student names — nothing else)
//   - queries:   reads the page can ask for
//   - mutations: changes the page can ask for
//   - endpoints: plain web addresses (just a health check)
//
// Every query and mutation that touches classroom data starts with
// requireTeacher(ctx), which refuses anyone who isn't signed in with a
// verified @orangeusd.org Google account. The actual work happens in
// server/classroom.ts, which also checks that the class belongs to the teacher.
import {
  boolean,
  capsule,
  endpoint,
  mutation,
  number,
  query,
  string,
  table,
  text,
  userId,
} from "@spacefast/zero/server";

import { checkTeacher, requireTeacher } from "./access";
import * as classroom from "./classroom";

export default capsule({
  name: "Equity Picks",

  // The database. Names only — never student IDs (see SPEC.md).
  schema: {
    // One row per class.
    classes: table({
      owner: userId(), // the teacher who owns this class
      name: string(), // e.g. "Period 3 Math"
      selected: string().default(""), // student in the "Selected" display ("" = nobody)
    }).index("by_owner", ["owner"]),

    // One row per student in a class.
    students: table({
      owner: userId(), // same teacher as the class (an extra safety check)
      classId: string(), // which class they're in
      name: string(), // the student's name — the only thing we keep about them
      place: number().default(0), // their place in this round's shuffled order
      done: boolean().default(false), // true once picked this round
    }).index("by_class", ["classId"]),
  },

  queries: {
    // Who am I? The page uses this to show the right screen.
    // It only ever describes the person asking — never anyone else.
    me: query(async (ctx) => {
      const check = checkTeacher(ctx.auth);
      return {
        signedIn: ctx.auth.isSignedIn,
        displayName: ctx.auth.displayName,
        // Shown back to the person themselves so they can see which account
        // they used (handy when someone signs in with a personal Gmail).
        email: ctx.auth.isSignedIn ? ctx.auth.email ?? null : null,
        allowed: check.allowed,
        reason: check.allowed ? null : check.reason,
        // Sign-in details shown on the "Teachers only" screen, so a teacher who
        // is wrongly turned away can tell us which check failed. Again, only
        // about the person asking.
        provider: ctx.auth.provider ?? null,
        emailVerified: ctx.auth.isSignedIn ? ctx.auth.emailVerified ?? null : null,
      };
    }),

    // The teacher's classes, A–Z, with how many students each has.
    myClasses: query(async (ctx) => classroom.listClasses(ctx.db, requireTeacher(ctx))),

    // One class: its students, who's selected, and who's up next.
    // Null if the class is gone (or was never this teacher's).
    classView: query(async (ctx, classId: string) =>
      classroom.findClassView(ctx.db, requireTeacher(ctx), classId),
    ),
  },

  mutations: {
    createClass: mutation(async (ctx, input: { name: string; names: string[] }) =>
      classroom.createClass(ctx.db, requireTeacher(ctx), input?.name, input?.names),
    ),
    renameClass: mutation(async (ctx, input: { classId: string; name: string }) =>
      classroom.renameClass(ctx.db, requireTeacher(ctx), input?.classId, input?.name),
    ),
    deleteClass: mutation(async (ctx, classId: string) =>
      classroom.deleteClass(ctx.db, requireTeacher(ctx), classId),
    ),
    addStudents: mutation(async (ctx, input: { classId: string; names: string[] }) =>
      classroom.addStudents(ctx.db, requireTeacher(ctx), input?.classId, input?.names),
    ),
    renameStudent: mutation(async (ctx, input: { studentId: string; name: string }) =>
      classroom.renameStudent(ctx.db, requireTeacher(ctx), input?.studentId, input?.name),
    ),
    removeStudent: mutation(async (ctx, studentId: string) =>
      classroom.removeStudent(ctx.db, requireTeacher(ctx), studentId),
    ),
    // Picks the next student in a class and saves the progress.
    pick: mutation(async (ctx, classId: string) =>
      classroom.pick(ctx.db, requireTeacher(ctx), classId),
    ),
  },

  endpoints: {
    // Visit /api/status in a browser: it should say "ok".
    status: endpoint({ method: "GET", path: "/api/status" }, () => text("ok")),
  },
});
