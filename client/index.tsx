// client/index.tsx — the layout shared by every page.
//
// Whatever a page shows is placed where {children} appears below.
// The header shows the app name and, once a teacher is signed in, their name
// and a "Sign out" button. (Signing in happens on the page itself, with
// Google's button — see client/GoogleSignIn.tsx.)
// The classes (like "text-ink" or "p-6") are Tailwind styling classes;
// Spacefast turns them into real CSS when it builds the site.
import type { ComponentChildren } from "preact";
import { signOutLocally, useSignedIn } from "./session";
import { Button } from "./ui";

function AccountArea() {
  const signedIn = useSignedIn();
  if (!signedIn) return null;
  return (
    <div class="flex flex-wrap items-center gap-3">
      <span class="text-lg text-ink-muted">{signedIn.name}</span>
      <Button onClick={signOutLocally}>Sign out</Button>
    </div>
  );
}

export function Layout({ children }: { children: ComponentChildren }) {
  return (
    <main class="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-6 p-6 text-ink">
      <header class="flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-3xl font-bold">Equity Picks</h1>
        <AccountArea />
      </header>
      {children}
    </main>
  );
}
