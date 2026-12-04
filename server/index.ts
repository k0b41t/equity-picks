// server/index.ts — the server side of Equity Picks.
//
// Spacefast Zero runs this code on its servers. It declares:
//   - schema:    the database tables (classes, student names, and each
//                teacher's look — nothing else)
//   - actions:   signIn, which checks a Google sign-in and hands out a pass
//   - queries:   reads the page can ask for
//   - mutations: changes the page can ask for
//   - endpoints: plain web addresses (just a health check)
//
// Sign-in uses our own Google app (see server/google.ts and server/session.ts).
// Every query and mutation that touches classroom data takes the teacher's
// session pass and starts with requireTeacher(ctx, session), which refuses
// anyone without a valid pass. The actual work happens in
// server/classroom.ts, which also checks that the class belongs to the teacher.
import {
  action,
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

import { requireTeacher, signer, teacherFromSession, type Session } from "./access";
import * as classroom from "./classroom";
import * as looks from "./looks";
import { SIGN_IN_PROBLEMS, checkGoogleIdToken } from "./google";
import { makeSession } from "./session";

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

    // One row per teacher: the theme and decorations they chose in the Look
    // menu (see shared/looks.ts). No student data.
    looks: table({
      owner: userId(), // the teacher
      theme: string(), // e.g. "roll-call"
      decoration: string(), // the decorations, e.g. "snowfall,twinkle-lights" ("" = none)
    }).index("by_owner", ["owner"]),
  },

  actions: {
    // Step 2 of signing in: the page sends Google's ID token; if Google
    // confirms a verified Orange USD account, we hand back a session pass.
    signIn: action(async (ctx, idToken: string) => {
      const check = await checkGoogleIdToken(idToken, (url) => fetch(url), Date.now());
      if (!check.ok) {
        ctx.log.info("Sign-in refused", { reason: check.reason }); // never logs the token
        throw new Error(SIGN_IN_PROBLEMS[check.reason]);
      }
      const session: Session = await makeSession(check, signer(ctx.crypto), Date.now());
      return { session, name: check.name, email: check.email };
    }),
  },

  queries: {
    // Who am I? Answers for the pass the page sent (never anyone else).
    me: query(async (ctx, session: Session | null) => {
      const teacher = await teacherFromSession(ctx, session);
      return teacher
        ? { signedIn: true as const, name: teacher.name, email: teacher.email }
        : { signedIn: false as const };
    }),

    // The teacher's classes, A–Z, with how many students each has.
    myClasses: query(async (ctx, session: Session | null) =>
      classroom.listClasses(ctx.db, await requireTeacher(ctx, session)),
    ),

    // One class: its students, who's selected, and who's up next.
    // Null if the class is gone (or was never this teacher's).
    classView: query(async (ctx, session: Session | null, classId: string) =>
      classroom.findClassView(ctx.db, await requireTeacher(ctx, session), classId),
    ),

    // The teacher's chosen theme and decorations (defaults if never chosen).
    myLook: query(async (ctx, session: Session | null) =>
      looks.getLook(ctx.db, await requireTeacher(ctx, session)),
    ),
  },

  // Every change carries the teacher's pass as `session`.
  mutations: {
    createClass: mutation(async (ctx, input: { session: Session; name: string; names: string[] }) =>
      classroom.createClass(ctx.db, await requireTeacher(ctx, input?.session), input?.name, input?.names),
    ),
    renameClass: mutation(async (ctx, input: { session: Session; classId: string; name: string }) =>
      classroom.renameClass(ctx.db, await requireTeacher(ctx, input?.session), input?.classId, input?.name),
    ),
    deleteClass: mutation(async (ctx, input: { session: Session; classId: string }) =>
      classroom.deleteClass(ctx.db, await requireTeacher(ctx, input?.session), input?.classId),
    ),
    addStudents: mutation(async (ctx, input: { session: Session; classId: string; names: string[] }) =>
      classroom.addStudents(ctx.db, await requireTeacher(ctx, input?.session), input?.classId, input?.names),
    ),
    renameStudent: mutation(async (ctx, input: { session: Session; studentId: string; name: string }) =>
      classroom.renameStudent(ctx.db, await requireTeacher(ctx, input?.session), input?.studentId, input?.name),
    ),
    removeStudent: mutation(async (ctx, input: { session: Session; studentId: string }) =>
      classroom.removeStudent(ctx.db, await requireTeacher(ctx, input?.session), input?.studentId),
    ),
    // Picks the next student in a class and saves the progress.
    pick: mutation(async (ctx, input: { session: Session; classId: string }) =>
      classroom.pick(ctx.db, await requireTeacher(ctx, input?.session), input?.classId),
    ),
    // Saves the teacher's theme and decorations from the Look menu.
    setLook: mutation(async (ctx, input: { session: Session; theme: string; decorations: string[] }) =>
      looks.setLook(ctx.db, await requireTeacher(ctx, input?.session), input),
    ),
  },

  endpoints: {
    // Visit /api/status in a browser: it should say "ok".
    status: endpoint({ method: "GET", path: "/api/status" }, () => text("ok")),
  },
});
