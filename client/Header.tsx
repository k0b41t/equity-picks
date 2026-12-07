// client/Header.tsx — the strip across the top of every screen.
//
// Left: the "Equity Picks" wordmark. Middle (optional): whatever the screen
// passes in as `nav` — the Pick / Classes tabs. Right: a "Sign out" button
// (no name: the screen is projected, so the teacher's name stays off it), and
// (optional) `tools` — the Look and decorations
// buttons (client/LookMenu.tsx). Colors come from the screen's mood (stage or paper),
// set in client/themes/roll-call.ts.
import type { ComponentChildren } from "preact";
import { signOutLocally, useSignedIn } from "./session";

export function Header(props: { nav?: ComponentChildren; tools?: ComponentChildren }) {
  const signedIn = useSignedIn();
  return (
    <header class="ep-top">
      <h1 class="ep-mark">
        Equity <i>Picks</i>
        {/* "✱" (heavy asterisk), not "✳": some computers draw ✳ as a green emoji. */}
        <span aria-hidden="true">✱</span>
      </h1>
      {props.nav}
      {signedIn && (
        <div class="ep-who">
          <button type="button" class="ep-linkbtn" onClick={signOutLocally}>
            Sign out
          </button>
        </div>
      )}
      {props.tools}
    </header>
  );
}
