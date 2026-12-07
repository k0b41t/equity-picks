// tests/signin.test.ts — checks Google sign-in and session passes.
// Google is never actually contacted: a pretend Google answers instead.
// Run all tests with:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, timingSafeEqual } from "node:crypto";
import { checkGoogleIdToken } from "../server/google";
import { makeSession, readSession } from "../server/session";
import { requireTeacher, teacherFromSession } from "../server/access";
import { GOOGLE_CLIENT_ID, isStudentEmail, isTeacherEmail } from "../shared/teachers";

const NOW = Date.UTC(2026, 11, 4, 16, 0, 0);
const TOKEN = "x".repeat(40); // stands in for Google's ID token

// What Google's checking service says about a good teacher sign-in (fake person).
function goodClaims(): Record<string, unknown> {
  return {
    iss: "https://accounts.google.com",
    aud: GOOGLE_CLIENT_ID,
    exp: String(NOW / 1000 + 600),
    email: "teacher.a@orangeusd.org",
    email_verified: "true",
    hd: "orangeusd.org",
    sub: "1234",
    name: "Teacher A",
  };
}

// A pretend Google that answers with the given claims (or refuses).
function fakeGoogle(claims: Record<string, unknown> | "refuse" | "offline") {
  return async () => {
    if (claims === "offline") throw new Error("network down");
    return { ok: claims !== "refuse", json: async () => (claims === "refuse" ? { error: "invalid_token" } : claims) };
  };
}

test("a verified Orange USD Google account is accepted", async () => {
  assert.deepEqual(await checkGoogleIdToken(TOKEN, fakeGoogle(goodClaims()), NOW), {
    ok: true,
    sub: "1234",
    email: "teacher.a@orangeusd.org",
    name: "Teacher A",
  });
});

test("Google sign-ins that aren't verified Orange USD teachers are refused", async () => {
  const cases: [string, Record<string, unknown>, string][] = [
    ["made for another app", { aud: "someone-else.apps.googleusercontent.com" }, "wrong-app"],
    ["expired", { exp: String(NOW / 1000 - 1) }, "bad-token"],
    ["not from Google", { iss: "https://evil.example.com" }, "bad-token"],
    ["unverified email", { email_verified: "false" }, "unverified"],
    ["no email", { email: undefined }, "unverified"],
    ["personal Gmail", { email: "someone@gmail.com", hd: undefined }, "wrong-domain"],
    ["email looks right but not the school's Workspace", { hd: undefined }, "wrong-domain"],
    ["another school's Workspace", { email: "t@other.org", hd: "other.org" }, "wrong-domain"],
    ["tricky look-alike address", { email: "t@orangeusd.org.evil.com" }, "wrong-domain"],
    ["student account (all digits)", { email: "12345678@orangeusd.org" }, "student"],
    ["student account, capitals and spaces", { email: " 87654321@OrangeUSD.org " }, "student"],
    ["missing Google ID", { sub: undefined }, "bad-token"],
  ];
  for (const [what, change, reason] of cases) {
    const result = await checkGoogleIdToken(TOKEN, fakeGoogle({ ...goodClaims(), ...change }), NOW);
    assert.deepEqual(result, { ok: false, reason }, what);
  }
});

test("a token Google rejects, a garbage token, or Google being down are refused", async () => {
  assert.deepEqual(await checkGoogleIdToken(TOKEN, fakeGoogle("refuse"), NOW), { ok: false, reason: "bad-token" });
  assert.deepEqual(await checkGoogleIdToken("short", fakeGoogle(goodClaims()), NOW), { ok: false, reason: "bad-token" });
  assert.deepEqual(await checkGoogleIdToken(42, fakeGoogle(goodClaims()), NOW), { ok: false, reason: "bad-token" });
  assert.deepEqual(await checkGoogleIdToken(TOKEN, fakeGoogle("offline"), NOW), {
    ok: false,
    reason: "google-unreachable",
  });
});

// --- Session passes -------------------------------------------------------

// A pretend version of Spacefast's signing, using a test-only key.
const sign = async (data: string) => createHmac("sha256", "test-only-key").update(data).digest("hex");
const equal = async (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const WHO = { sub: "1234", email: "teacher.a@orangeusd.org", name: "Teacher A" };

test("a pass we made can be read back until it expires", async () => {
  const session = await makeSession(WHO, sign, NOW);
  assert.deepEqual(await readSession(session, sign, equal, NOW + 60_000), { ...WHO, exp: NOW + 12 * 3600_000 });
  assert.equal(await readSession(session, sign, equal, NOW + 12 * 3600_000), null, "expired after 12 hours");
});

test("forged or changed passes are refused", async () => {
  const session = await makeSession(WHO, sign, NOW);
  // Someone edits the pass to become another teacher.
  const changed = { ...session, data: session.data.replace("1234", "9999") };
  assert.equal(await readSession(changed, sign, equal, NOW), null);
  // Someone makes a pass with a different key.
  const otherSign = async (d: string) => createHmac("sha256", "attacker-key").update(d).digest("hex");
  assert.equal(await readSession(await makeSession(WHO, otherSign, NOW), sign, equal, NOW), null);
  // Junk.
  for (const junk of [null, undefined, "pass", { data: 1, sig: 2 }, { data: "{}", sig: "" }]) {
    assert.equal(await readSession(junk, sign, equal, NOW), null);
  }
});

// --- requireTeacher, with a pretend ctx.crypto ----------------------------

const ctx = {
  crypto: {
    hmacSha256: async ({ data }: { key: string; data: string }) => sign(data),
    timingSafeEqual: equal,
  },
};

test("requireTeacher accepts a valid pass and uses the Google ID as the owner", async () => {
  const session = await makeSession(WHO, sign, Date.now());
  assert.equal(await requireTeacher(ctx, session), "google:1234");
  assert.deepEqual(await teacherFromSession(ctx, session), {
    id: "google:1234",
    email: "teacher.a@orangeusd.org",
    name: "Teacher A",
  });
});

test("requireTeacher refuses a missing pass or a pass for a non-school email", async () => {
  await assert.rejects(() => requireTeacher(ctx, null), /sign in/);
  const outsider = await makeSession({ ...WHO, email: "someone@gmail.com" }, sign, Date.now());
  await assert.rejects(() => requireTeacher(ctx, outsider), /sign in/);
});

// --- Students are kept out -------------------------------------------------

test("student accounts (all digits before the @) are not teachers", () => {
  assert.equal(isStudentEmail("12345678@orangeusd.org"), true);
  assert.equal(isTeacherEmail("12345678@orangeusd.org"), false);
  // Teacher-style addresses still count, including ones with a digit in them.
  assert.equal(isTeacherEmail("jsmith@orangeusd.org"), true);
  assert.equal(isTeacherEmail("jsmith2@orangeusd.org"), true);
  assert.equal(isStudentEmail("jsmith2@orangeusd.org"), false);
});

test("a pass made out to a student account is refused", async () => {
  const studentPass = await makeSession({ ...WHO, email: "12345678@orangeusd.org" }, sign, Date.now());
  await assert.rejects(() => requireTeacher(ctx, studentPass), /sign in/);
});
