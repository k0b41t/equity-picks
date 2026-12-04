// client/api.ts — the page's connection to the server.
//
// `api.useQuery("myClasses")` reads data and stays up to date automatically;
// `api.useMutation("pick")` returns a function that asks the server to change
// something. The names match the queries and mutations in server/index.ts, and
// TypeScript checks that we call them with the right arguments.
import { createClient } from "@spacefast/zero/client";
import type app from "../server/index";

export const api = createClient<typeof app>();

// Turns whatever went wrong into a sentence a teacher can read.
export function errorMessage(error: unknown): string {
  const text = error instanceof Error ? error.message : String(error ?? "");
  return text.trim() || "Something went wrong. Please try again.";
}
