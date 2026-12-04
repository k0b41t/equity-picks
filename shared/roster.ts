// shared/roster.ts — rules for class names and student names.
//
// Used by the page (to give quick feedback) and by the server (which is what
// actually enforces the rules — a browser can be tampered with).

// Limits that keep the app fast and the data tidy.
export const MAX_NAME_LENGTH = 60; // characters, for both class and student names
export const MAX_STUDENTS_PER_CLASS = 100;
export const MAX_CLASSES_PER_TEACHER = 50;

// Tidies a name: removes invisible control characters, squeezes runs of
// spaces into one, and trims the ends. "  Student   A " -> "Student A".
export function cleanName(raw: string): string {
  return raw
    .normalize("NFC")
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Student names only — never student IDs (see SPEC.md). A long run of digits
// almost certainly means an ID got pasted in, so we refuse it.
export function looksLikeStudentId(name: string): boolean {
  return /\d{4,}/.test(name);
}

// Checks one (already cleaned) name. Returns a friendly problem message,
// or null if the name is fine.
export function nameProblem(name: string, what: "Class" | "Student" = "Student"): string | null {
  if (name === "") return `${what} name can't be blank.`;
  if (name.length > MAX_NAME_LENGTH) {
    return `"${name.slice(0, 20)}…" is too long (${MAX_NAME_LENGTH} characters at most).`;
  }
  if (what === "Student" && looksLikeStudentId(name)) {
    return `"${name}" looks like it contains a student ID. Equity Picks stores names only.`;
  }
  return null;
}

// Turns typed or pasted text (one name per line) into a clean list of names.
// Blank lines are skipped.
export function parseNameList(text: string): string[] {
  return text
    .split(/\r\n|\r|\n/)
    .map(cleanName)
    .filter((name) => name !== "");
}
