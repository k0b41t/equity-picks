// server/access.ts — the sign-in rule, enforced on the server.
//
// Every server function that reads or changes classroom data must call
// requireTeacher(ctx) first. It refuses anyone who is not signed in with a
// Google account whose email is verified and ends in @orangeusd.org.
//
// "Fail closed": if Google or Spacefast doesn't tell us the email, or doesn't
// say it's verified, we refuse. Better to lock a teacher out by mistake (and
// fix it) than to let a stranger in.
import { isTeacherEmail } from "../shared/teachers";

// The parts of ctx.auth we look at. (Spacefast fills these in for us.)
type AuthInfo = {
  isSignedIn: boolean;
  provider: string | null;
  email?: string;
  emailVerified?: boolean;
  userId: string | null;
  displayName: string;
};

export type AccessCheck =
  | { allowed: true; teacherId: string }
  | { allowed: false; reason: "signed-out" | "not-google" | "no-email" | "wrong-domain" };

// Looks at who is signed in and decides whether they are a teacher.
export function checkTeacher(auth: AuthInfo): AccessCheck {
  if (!auth.isSignedIn || !auth.userId) return { allowed: false, reason: "signed-out" };
  if (auth.provider !== "google") return { allowed: false, reason: "not-google" };
  if (!auth.email || auth.emailVerified !== true) return { allowed: false, reason: "no-email" };
  if (!isTeacherEmail(auth.email)) return { allowed: false, reason: "wrong-domain" };
  // The teacher's Spacefast user ID is what we will store as the "owner" of
  // their classes, so one teacher can never see another teacher's classes.
  return { allowed: true, teacherId: auth.userId };
}

// Use at the top of every handler that touches classroom data.
// Returns the teacher's ID, or stops the request with an error.
export function requireTeacher(ctx: { auth: AuthInfo }): string {
  const check = checkTeacher(ctx.auth);
  if (!check.allowed) {
    throw new Error("Equity Picks is only for Orange USD teachers. Please sign in with your @orangeusd.org Google account.");
  }
  return check.teacherId;
}
