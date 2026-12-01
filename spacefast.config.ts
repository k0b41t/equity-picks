// spacefast.config.ts — tells Spacefast how to build and run Equity Picks.
//
// "zero" is Spacefast's app runtime: it gives us a database, server code,
// and sign-in. Spacefast reads this file on every build (each push to main).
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
  // App sign-in: Google only, through Spacefast's own Google app ("managed").
  // Who may actually use the app (@orangeusd.org only) is checked by our
  // server code in server/access.ts, not here.
  users: {
    enabled: true,
    providers: {
      google: { mode: "managed" },
      gravatar: { enabled: false },
      spacefast: { enabled: false },
    },
  },
});
