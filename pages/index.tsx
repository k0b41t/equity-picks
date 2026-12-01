"use client";
// pages/index.tsx — the home page (the "/" address).
//
// The "use client" line above tells Spacefast this page runs in the browser.
// For now it is a "Hello, World!" page that proves the whole pipeline works:
// Claude → GitHub → Spacefast → the website.
import { Card } from "@spacefast/zero/kit";

export default function HomePage() {
  return (
    <Card title="Hello, World!" subtitle="Built by Claude, stored on GitHub, published by Spacefast.">
      {/* Large text so it can be read when projected in class. */}
      <p class="text-xl">The picker is coming soon.</p>
    </Card>
  );
}
