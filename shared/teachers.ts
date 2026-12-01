// shared/teachers.ts — who counts as a teacher.
//
// This file is shared by the server and the page. The SERVER is what actually
// enforces the rule (the page can be tampered with in a browser; the server
// can't). The page only uses it to show friendly messages.

// Only Google accounts at this school district may use Equity Picks.
export const TEACHER_EMAIL_DOMAIN = "orangeusd.org";

// True when an email address ends in "@orangeusd.org" (any capitalization).
// "someone@orangeusd.org.evil.com" or "x@notorangeusd.org" do NOT count.
export function isTeacherEmail(email: string | null | undefined): boolean {
  if (typeof email !== "string") return false;
  const cleaned = email.trim().toLowerCase();
  return cleaned.endsWith("@" + TEACHER_EMAIL_DOMAIN);
}
