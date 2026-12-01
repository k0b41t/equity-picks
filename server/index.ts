// server/index.ts — the server side of Equity Picks.
//
// Spacefast Zero runs this code on its servers. Later it will hold the
// database tables (classes, student names, pick progress) and the functions
// that read and change them. Right now it has:
//   - "me": tells the page who is signed in and whether they're allowed in.
//   - /api/status: a tiny check that the server is alive.
import { capsule, endpoint, query, text } from "@spacefast/zero/server";

import { checkTeacher } from "./access";

export default capsule({
  name: "Equity Picks",

  // No database tables yet — those arrive in the next step.
  schema: {},

  queries: {
    // Who am I? The page uses this to show the right screen.
    // It only ever describes the person asking — never anyone else.
    me: query(async (ctx) => {
      const check = checkTeacher(ctx.auth);
      return {
        signedIn: ctx.auth.isSignedIn,
        displayName: ctx.auth.displayName,
        // Shown back to the person themselves so they can see which account
        // they used (handy when someone signs in with a personal Gmail).
        email: ctx.auth.isSignedIn ? ctx.auth.email ?? null : null,
        allowed: check.allowed,
        reason: check.allowed ? null : check.reason,
      };
    }),
  },

  endpoints: {
    // Visit /api/status in a browser: it should say "ok".
    status: endpoint({ method: "GET", path: "/api/status" }, () => text("ok")),
  },
});
