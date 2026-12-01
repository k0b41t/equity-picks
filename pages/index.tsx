"use client";
// pages/index.tsx — the home page (the "/" address).
//
// The "use client" line above tells Spacefast this page runs in the browser.
// It asks the server "who am I?" (the "me" query) and shows one of:
//   - a welcome asking the teacher to sign in,
//   - a polite "teachers only" message for other accounts,
//   - the teacher's home (the picker will go here in a later step).
import { useQuery } from "@spacefast/zero/client";
import { Alert, Card, Spinner } from "@spacefast/zero/kit";
import { TEACHER_EMAIL_DOMAIN } from "../shared/teachers";

// The shape of the answer from the server's "me" query.
type Me = {
  signedIn: boolean;
  displayName: string;
  email: string | null;
  allowed: boolean;
  reason: "signed-out" | "not-google" | "no-email" | "wrong-domain" | null;
};

export default function HomePage() {
  const me = useQuery<Me>("me");

  // Still waiting for the server's answer.
  if (!me) return <Spinner />;

  // Nobody signed in yet.
  if (!me.signedIn) {
    return (
      <Card title="Welcome, teachers!" subtitle="Call on every student fairly — no repeats until everyone's had a turn.">
        <p class="text-xl">
          Sign in with your <strong>@{TEACHER_EMAIL_DOMAIN}</strong> Google account to get started.
        </p>
      </Card>
    );
  }

  // Signed in, but not with a school Google account.
  if (!me.allowed) {
    return (
      <Alert tone="danger" title="Teachers only">
        <p class="text-xl">
          Equity Picks is only for Orange USD teachers. You're signed in as{" "}
          <strong>{me.email ?? me.displayName}</strong>. Please sign out and sign in with your{" "}
          <strong>@{TEACHER_EMAIL_DOMAIN}</strong> Google account.
        </p>
      </Alert>
    );
  }

  // A verified Orange USD teacher.
  return (
    <Card title={`Hello, ${me.displayName}!`} subtitle={`Signed in as ${me.email}`}>
      <p class="text-xl">You're in. The picker is coming soon.</p>
    </Card>
  );
}
