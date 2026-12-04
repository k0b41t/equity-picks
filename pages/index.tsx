"use client";
// pages/index.tsx — the home page (the "/" address).
//
// The "use client" line above tells Spacefast this page runs in the browser.
// It shows one of:
//   - a welcome with Google's "Sign in with Google" button,
//   - the teacher's home (client/TeacherHome.tsx) once signed in.
// The server re-checks the sign-in pass on every request, so an expired or
// tampered pass just brings the teacher back to the welcome screen.
import { useEffect } from "preact/hooks";
import { api } from "../client/api";
import { GoogleSignIn } from "../client/GoogleSignIn";
import { signOutLocally, useSignedIn } from "../client/session";
import { TeacherHome } from "../client/TeacherHome";
import { Panel } from "../client/ui";
import { TEACHER_EMAIL_DOMAIN } from "../shared/teachers";

export default function HomePage() {
  const signedIn = useSignedIn();
  if (!signedIn) return <Welcome />;
  return <CheckedHome />;
}

function Welcome() {
  return (
    <Panel title="Welcome, teachers!">
      <p class="text-xl">Call on every student fairly — no repeats until everyone's had a turn.</p>
      <p class="text-xl">
        Sign in with your <strong>@{TEACHER_EMAIL_DOMAIN}</strong> Google account to get started.
      </p>
      <GoogleSignIn />
    </Panel>
  );
}

// Asks the server whether the saved pass is still good before showing classes.
function CheckedHome() {
  const signedIn = useSignedIn();
  const me = api.useQuery("me", signedIn?.session ?? null);
  const expired = me !== undefined && !me.signedIn;
  useEffect(() => {
    if (expired) signOutLocally(); // pass expired: back to the welcome screen
  }, [expired]);

  if (me === undefined || expired) return <p class="text-lg">Loading…</p>;
  return <TeacherHome />;
}
