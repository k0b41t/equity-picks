// client/index.tsx — the layout shared by every page.
//
// Whatever a page shows is placed where {children} appears below.
// The header shows the app name and, on the right, either a
// "Sign in with Google" button or the teacher's name and a "Sign out" button.
// The classes (like "text-ink" or "p-6") are Tailwind styling classes;
// Spacefast turns them into real CSS when it builds the site.
import type { ComponentChildren } from "preact";
import { SignInWithGoogle, signOut, useAuth } from "@spacefast/zero/client";
import { Button, Spinner } from "@spacefast/zero/kit";

function AccountArea() {
  const auth = useAuth();
  if (auth.isLoading) return <Spinner size="sm" />;

  // Not signed in yet: show the Google button.
  if (!auth.isSignedIn) {
    return (
      <SignInWithGoogle className="rounded-md bg-accent px-4 py-2 text-lg font-semibold text-white">
        Sign in with Google
      </SignInWithGoogle>
    );
  }

  // Signed in: show who, plus a way out.
  return (
    <div class="flex items-center gap-3">
      <span class="text-lg text-ink-muted">{auth.displayName}</span>
      <Button variant="secondary" onClick={() => void signOut()}>
        Sign out
      </Button>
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
