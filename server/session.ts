// server/session.ts — our own sign-in "pass" for a teacher.
//
// Checking with Google on every click would be slow, so after Google says
// "yes, this is a verified Orange USD teacher" (server/google.ts) we give the
// page a session pass. The page sends the pass along with every request.
//
// The pass is just some readable text (who the teacher is, and when the pass
// expires) plus a signature. The signature is made with a secret key that only
// the server knows (kept in Spacefast, never in this code), so nobody can make
// or change a pass themselves: change one letter and the signature no longer
// matches. Passes last one school day.

export const SESSION_HOURS = 12;

// A pass, as the page stores and sends it.
export type Session = { data: string; sig: string };

// What's inside a pass.
export type SessionInfo = {
  sub: string; // Google's permanent ID for the teacher
  email: string;
  name: string;
  exp: number; // when the pass expires (milliseconds since 1970)
};

// Signs text with the server's secret; compares two signatures safely.
// server/access.ts supplies the real versions; tests supply pretend ones.
export type Sign = (data: string) => Promise<string>;
export type Equal = (a: string, b: string) => Promise<boolean>;

export async function makeSession(
  who: { sub: string; email: string; name: string },
  sign: Sign,
  nowMs: number,
): Promise<Session> {
  const info: SessionInfo = { ...who, exp: nowMs + SESSION_HOURS * 60 * 60 * 1000 };
  const data = JSON.stringify(info);
  return { data, sig: await sign(data) };
}

// Returns what's inside a pass, or null if it's missing, forged, changed,
// or expired.
export async function readSession(
  session: unknown,
  sign: Sign,
  equal: Equal,
  nowMs: number,
): Promise<SessionInfo | null> {
  if (!session || typeof session !== "object") return null;
  const { data, sig } = session as Partial<Session>;
  if (typeof data !== "string" || typeof sig !== "string" || data.length > 2000) return null;

  // Re-sign the text ourselves; it must match the signature exactly.
  if (!(await equal(await sign(data), sig))) return null;

  let info: Partial<SessionInfo>;
  try {
    info = JSON.parse(data);
  } catch {
    return null;
  }
  if (
    typeof info.sub !== "string" ||
    typeof info.email !== "string" ||
    typeof info.name !== "string" ||
    typeof info.exp !== "number" ||
    info.exp <= nowMs
  ) {
    return null;
  }
  return { sub: info.sub, email: info.email, name: info.name, exp: info.exp };
}
