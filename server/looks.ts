// server/looks.ts — reading and saving a teacher's look (theme + decoration).
//
// One row per teacher in the `looks` table. Like server/classroom.ts, each
// function gets the signed-in teacher's ID from server/index.ts (after
// requireTeacher), never from the browser, so a teacher can only ever read
// or change their own row. Kept apart from Spacefast's wiring so
// tests/looks.test.ts can run it against a pretend database.
import { cleanLook, isDecorationId, isThemeId, type Look } from "../shared/looks";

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

// The teacher's look, or the default (Roll Call, no decoration) if they've
// never chosen one.
export async function getLook(db: ReadLooksDb, teacherId: string): Promise<Look> {
  return cleanLook(await findRow(db, teacherId));
}

// Saves a new look. Both parts are checked against the built-in lists; an
// unknown name is refused with a message instead of being saved.
export async function setLook(db: LooksDb, teacherId: string, input: unknown): Promise<Look> {
  const v = (input ?? {}) as { theme?: unknown; decoration?: unknown };
  if (!isThemeId(v.theme)) throw new Error("That theme isn't available.");
  if (!isDecorationId(v.decoration)) throw new Error("That decoration isn't available.");
  const look: Look = { theme: v.theme, decoration: v.decoration };

  const row = await findRow(db, teacherId);
  if (row) await db.looks.update(row.id, look);
  else await db.looks.insert({ owner: teacherId, ...look });
  return look;
}
