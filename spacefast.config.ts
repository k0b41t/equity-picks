// spacefast.config.ts — tells Spacefast how to build and run Equity Picks.
//
// "zero" is Spacefast's app runtime: it gives us a database and server code.
// Spacefast reads this file on every build (each push to main).
import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "Equity Picks",
  runtime: {
    kind: "zero",
    // Server code: the database tables and the functions the page calls.
    server: "server/index.ts",
    // Shared page layout (header, sign-in area) wrapped around every page.
    client: "client/index.tsx",
  },
  // Sign-in: teachers use our own Google sign-in app (see server/google.ts).
  // Spacefast's built-in app sign-in is not used.
});
