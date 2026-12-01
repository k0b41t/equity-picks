// client/index.tsx — the layout shared by every page.
//
// Whatever a page shows is placed where {children} appears below.
// The classes (like "text-ink" or "p-6") are Tailwind styling classes;
// Spacefast turns them into real CSS when it builds the site.
import type { ComponentChildren } from "preact";

export function Layout({ children }: { children: ComponentChildren }) {
  return (
    <main class="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-6 p-6 text-ink">
      <header>
        <h1 class="text-3xl font-bold">Equity Picks</h1>
      </header>
      {children}
    </main>
  );
}
