// server/google.ts — checks a "Sign in with Google" proof.
//
// When a teacher signs in, Google's button gives the page an "ID token": a
// signed note from Google saying who the person is. The page sends it here.
// We don't trust the page: we ask Google's own checking service whether the
// note is genuine, then check that it:
//   - was made for OUR app (not some other website's Google sign-in),
//   - hasn't expired,
//   - has an email Google has verified,
//   - belongs to the Orange USD Google Workspace (orangeusd.org).
// Anything missing or unexpected means "no" (we "fail closed").
import { GOOGLE_CLIENT_ID, TEACHER_EMAIL_DOMAIN, isStudentEmail, isTeacherEmail } from "../shared/teachers";

// Google's checking service. It answers with the token's contents if the
// token is genuine, or an error if it isn't.
const TOKENINFO_URL = "https://oauth2.googleapis.com/tokeninfo?id_token=";

export type GoogleCheck =
  | { ok: true; sub: string; email: string; name: string }
  | { ok: false; reason: "bad-token" | "wrong-app" | "unverified" | "wrong-domain" | "student" | "google-unreachable" };

// The plain fetch function; tests pass a pretend one.
type FetchFn = (url: string) => Promise<{ ok: boolean; json(): Promise<unknown> }>;

export async function checkGoogleIdToken(
  idToken: unknown,
  fetchFn: FetchFn,
  nowMs: number,
): Promise<GoogleCheck> {
  if (typeof idToken !== "string" || idToken.length < 20 || idToken.length > 4096) {
    return { ok: false, reason: "bad-token" };
  }

  let claims: Record<string, unknown>;
  try {
    const response = await fetchFn(TOKENINFO_URL + encodeURIComponent(idToken));
    if (!response.ok) return { ok: false, reason: "bad-token" }; // Google says it's not genuine
    const body = await response.json();
    if (!body || typeof body !== "object") return { ok: false, reason: "bad-token" };
    claims = body as Record<string, unknown>;
  } catch {
    return { ok: false, reason: "google-unreachable" };
  }

  // Issued by Google, for our app, and not expired.
  const issuer = claims.iss;
  if (issuer !== "accounts.google.com" && issuer !== "https://accounts.google.com") {
    return { ok: false, reason: "bad-token" };
  }
  if (claims.aud !== GOOGLE_CLIENT_ID) return { ok: false, reason: "wrong-app" };
  const expiresSeconds = Number(claims.exp);
  if (!Number.isFinite(expiresSeconds) || expiresSeconds * 1000 <= nowMs) {
    return { ok: false, reason: "bad-token" };
  }

  // A verified email at the school district's Google Workspace.
  // (Google sends these as text: "true", not true.)
  const email = typeof claims.email === "string" ? claims.email : "";
  const verified = claims.email_verified === "true" || claims.email_verified === true;
  if (!email || !verified) return { ok: false, reason: "unverified" };
  // Students have school accounts too (all digits before the @): turn them
  // away with their own message, before the general domain check.
  if (claims.hd === TEACHER_EMAIL_DOMAIN && isStudentEmail(email)) return { ok: false, reason: "student" };
  if (claims.hd !== TEACHER_EMAIL_DOMAIN || !isTeacherEmail(email)) {
    return { ok: false, reason: "wrong-domain" };
  }

  // `sub` is Google's permanent ID for this person. It never changes, even if
  // their name or email does, so it's what we use to know whose classes are whose.
  const sub = typeof claims.sub === "string" ? claims.sub : "";
  if (!sub) return { ok: false, reason: "bad-token" };
  const name = typeof claims.name === "string" && claims.name.trim() ? claims.name.trim() : email;
  return { ok: true, sub, email: email.toLowerCase(), name };
}

// What to tell the teacher for each kind of "no".
export const SIGN_IN_PROBLEMS: Record<Exclude<GoogleCheck, { ok: true }>["reason"], string> = {
  "bad-token": "Google sign-in didn't go through. Please try again.",
  "wrong-app": "That sign-in was meant for a different app. Please try again.",
  unverified: "Google hasn't verified that email address.",
  student: "Equity Picks is for teachers only. Student accounts can't sign in.",
  "wrong-domain": `Equity Picks is only for Orange USD teachers. Please use your @${TEACHER_EMAIL_DOMAIN} Google account.`,
  "google-unreachable": "Couldn't reach Google to check your sign-in. Please try again in a moment.",
};
