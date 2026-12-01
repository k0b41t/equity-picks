// server/index.ts — the server side of Equity Picks.
//
// Spacefast Zero runs this code on its servers. Later it will hold the
// database tables (classes, student names, pick progress) and the functions
// that read and change them. For the "Hello, World!" step it only has one
// tiny endpoint, so we can check that the server is alive.
import { capsule, endpoint, text } from "@spacefast/zero/server";

export default capsule({
  name: "Equity Picks",

  // No database tables yet — those arrive in a later step.
  schema: {},

  endpoints: {
    // Visit /api/status in a browser: it should say "ok".
    status: endpoint({ method: "GET", path: "/api/status", mode: "read" }, () => text("ok")),
  },
});
