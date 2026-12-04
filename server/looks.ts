// server/looks.ts — reading and saving a teacher's look (theme + decorations).
//
// One row per teacher in the `looks` table. Like server/classroom.ts, each
// function gets the signed-in teacher's ID from server/index.ts (after
// requireTeacher), never from the browser, so a teacher can only ever read
// or change their own row. Kept apart from Spacefast's wiring so
// tests/looks.test.ts can run it against a pretend database.
import { cleanLook, decorationsToText, isDecorationId, isThemeId, sortDecorations, type Look } from "../shared/looks";

// `decoration` holds the chosen decorations as text, e.g. "snowfall,twinkle-lights".
export type LookRow = { id: string; owner: string; theme: string; decoration: string };

type IndexRange = { eq(field: string, value: unknown): IndexRange };
// Queries get a read-only database; mutations get one they can write to.
type ReadLooks = {
  withIndex(index: string, range?: (q: IndexRange) => IndexRange): { collect(): Promise<LookRow[]> };
};
type WriteLooks = ReadLooks & {
  insert(value: Omit<LookRow, "id">): Promise<LookRow>;
  update(id: string, patch: Partial<Omit<LookRow, "id">>): Promise<LookRow | null>;
};
export type ReadLooksDb = { looks: ReadLooks };
export type LooksDb = { looks: WriteLooks };

async function findRow(db: ReadLooksDb, teacherId: string): Promise<LookRow | null> {
  const rows = await db.looks.withIndex("by_owner", (q) => q.eq("owner", teacherId)).collect();
  return rows[0] ?? null;
}

// The teacher's look, or the default (Roll Call, no decorations) if they've
// never chosen one.
export async function getLook(db: ReadLooksDb, teacherId: string): Promise<Look> {
  return cleanLook(await findRow(db, teacherId));
}

// Saves a new look. The theme and every decoration are checked against the
// built-in lists; anything unknown is refused with a message, not saved.
export async function setLook(db: LooksDb, teacherId: string, input: unknown): Promise<Look> {
  const v = (input ?? {}) as { theme?: unknown; decorations?: unknown };
  if (!isThemeId(v.theme)) throw new Error("That theme isn't available.");
  if (!Array.isArray(v.decorations) || !v.decorations.every(isDecorationId)) {
    throw new Error("That decoration isn't available.");
  }
  const look: Look = { theme: v.theme, decorations: sortDecorations(v.decorations) };

  const fields = { theme: look.theme, decoration: decorationsToText(look.decorations) };
  const row = await findRow(db, teacherId);
  if (row) await db.looks.update(row.id, fields);
  else await db.looks.insert({ owner: teacherId, ...fields });
  return look;
}
