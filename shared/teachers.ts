// shared/teachers.ts — who counts as a teacher, and our Google sign-in app.
//
// This file is shared by the server and the page. The SERVER is what actually
// enforces the rules (the page can be tampered with in a browser; the server
// can't). The page only uses it to show friendly messages and Google's button.

// Only Google accounts at this school district may use Equity Picks.
export const TEACHER_EMAIL_DOMAIN = "orangeusd.org";

// Our own Google sign-in app ("OAuth client"), made in Google Cloud Console.
// This ID is public — it is meant to appear in web pages. (There is no secret
// here; the secret that signs our sessions lives in Spacefast, never in code.)
export const GOOGLE_CLIENT_ID = "728726368306-mvvasvh4kbhsulo3t8evcgrpfccccbfd.apps.googleusercontent.com";

// True for a student's school account. In Orange USD, student accounts are
// all digits before the @ (their student number, e.g. 12345678@orangeusd.org);
// teacher accounts are names (first initial, then last name).
export function isStudentEmail(email: string | null | undefined): boolean {
  if (typeof email !== "string") return false;
  const localPart = email.trim().toLowerCase().split("@")[0];
  return /^[0-9]+$/.test(localPart);
}

// True when an email address ends in "@orangeusd.org" (any capitalization)
// and is not a student account. "someone@orangeusd.org.evil.com" or
// "x@notorangeusd.org" do NOT count.
export function isTeacherEmail(email: string | null | undefined): boolean {
  if (typeof email !== "string") return false;
  const cleaned = email.trim().toLowerCase();
  return cleaned.endsWith("@" + TEACHER_EMAIL_DOMAIN) && !isStudentEmail(cleaned);
}
