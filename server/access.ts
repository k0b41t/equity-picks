// server/access.ts — the sign-in rule, enforced on the server.
//
// Teachers sign in with Google (server/google.ts) and get a signed session
// pass (server/session.ts). Every server function that reads or changes
// classroom data calls requireTeacher(ctx, session) first: no valid pass,
// no data. Passes are only ever given to verified @orangeusd.org Google
// accounts, so a valid pass means "a verified Orange USD teacher".
import { isTeacherEmail } from "../shared/teachers";
import { readSession, type Equal, type Session, type Sign } from "./session";

// The parts of Spacefast's ctx.crypto we use.
type Crypto = {
  hmacSha256(options: { key: string; data: string }): Promise<string>;
  timingSafeEqual(a: string, b: string): Promise<boolean>;
};

// Signs with the secret stored in Spacefast as the secret variable
// EQUITY_PICKS_SESSION_SECRET. Spacefast keeps the secret's value out of our
// code entirely (the name below must stay written out exactly like this).
export function signer(crypto: Crypto): Sign {
  return (data) => crypto.hmacSha256({ key: "EQUITY_PICKS_SESSION_SECRET", data });
}

function comparer(crypto: Crypto): Equal {
  return (a, b) => crypto.timingSafeEqual(a, b);
}

export type Teacher = { id: string; email: string; name: string };

// Returns the signed-in teacher, or null.
export async function teacherFromSession(ctx: { crypto: Crypto }, session: unknown): Promise<Teacher | null> {
  const info = await readSession(session, signer(ctx.crypto), comparer(ctx.crypto), Date.now());
  // The email check is belt-and-braces: passes are only made for teachers.
  if (!info || !isTeacherEmail(info.email)) return null;
  // "google:" + Google's permanent ID is the owner stored on each class, so
  // one teacher can never see another teacher's classes.
  return { id: "google:" + info.sub, email: info.email, name: info.name };
}

// Use at the top of every handler that touches classroom data.
// Returns the teacher's ID, or stops the request with an error.
export async function requireTeacher(ctx: { crypto: Crypto }, session: unknown): Promise<string> {
  const teacher = await teacherFromSession(ctx, session);
  if (!teacher) throw new Error("Please sign in again with your Orange USD Google account.");
  return teacher.id;
}

export type { Session };
