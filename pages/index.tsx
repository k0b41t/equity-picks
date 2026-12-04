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
import { Decorations } from "../client/Decorations";
import { GoogleSignIn } from "../client/GoogleSignIn";
import { Header } from "../client/Header";
import { useDecorationsOn, useLastLook } from "../client/look";
import { signOutLocally, useSignedIn } from "../client/session";
import { TeacherHome } from "../client/TeacherHome";
import { TEACHER_EMAIL_DOMAIN } from "../shared/teachers";

export default function HomePage() {
  const signedIn = useSignedIn();
  if (!signedIn) return <Welcome />;
  return <CheckedHome />;
}

// The signed-out page, on the stage. The row of marks is decoration
// (a little tally, half gold) that hints at what the app does. It shows the
// theme and decorations this computer showed last (client/look.ts).
function Welcome() {
  const look = useLastLook();
  const [decorationsOn] = useDecorationsOn();
  return (
    <div class="ep-screen ep-stage">
      {decorationsOn && <Decorations kinds={look.decorations} />}
      <Header />
      <section class="ep-welcome" aria-labelledby="welcome-title">
        <h2 id="welcome-title">
          Every student. <i>Every</i> turn.
        </h2>
        <p>Call on your class fairly — nobody gets picked twice until everyone's had a turn.</p>
        <div class="ep-marks" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => (
            <i key={i} class={i < 9 ? "is-done" : i === 9 ? "is-now" : ""} />
          ))}
        </div>
        <p class="ep-label">Sign in with your @{TEACHER_EMAIL_DOMAIN} Google account</p>
        <GoogleSignIn />
      </section>
    </div>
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

  if (me === undefined || expired) {
    return (
      <div class="ep-screen ep-stage">
        <p class="ep-quiet">Loading…</p>
      </div>
    );
  }
  return <TeacherHome />;
}
