// shared/looks.ts — the lists of themes and decorations a teacher can choose.
//
// Used by both sides: the page shows these choices in the Look menu, and the
// server refuses anything that isn't on these lists (so nobody can save a
// made-up value). To add a theme or decoration, add it here AND add its file
// (client/themes/ or client/decorations.tsx).

export const THEMES = [
  { id: "roll-call", name: "ELMO" }, // shown as "ELMO" (was "Roll Call"); the id stays, saved looks use it
  { id: "vaporwave", name: "Vaporwave" },
  { id: "chalkboard", name: "Chalkboard" },
  { id: "comic-book", name: "Comic Book" },
  { id: "level-up", name: "Level Up" },
  { id: "blueprint", name: "Blueprint" },
  { id: "neon-coast", name: "Neon Coast" },
  { id: "midnight-library", name: "Midnight Library" },
  { id: "jackpot", name: "Jackpot!" },
  { id: "lucky-reels", name: "Lucky Reels" },
] as const;

// Decorations can be stacked: a teacher picks any number of these (or none).
// Each one has a season `group`, used only to sort the Look menu into
// headings (Fall, Winter, Spring, Anytime). New ones go at the END of this
// list: the order here is the order they're saved in, so old saved looks
// keep working.
export const DECORATION_GROUPS = ["Fall", "Winter", "Spring", "Anytime"] as const;

export const DECORATIONS = [
  { id: "snowfall", name: "Snowfall", group: "Winter" },
  { id: "twinkle-lights", name: "Twinkling lights", group: "Winter" },
  { id: "falling-leaves", name: "Falling leaves", group: "Fall" },
  { id: "pennant-banner", name: "Pennant banner", group: "Anytime" },
  { id: "pumpkin-patch", name: "Pumpkin patch", group: "Fall" },
  { id: "stars-stripes", name: "Stars & stripes", group: "Anytime" },
  { id: "paper-lanterns", name: "Paper lanterns", group: "Winter" },
  { id: "floating-hearts", name: "Floating hearts", group: "Spring" },
  { id: "shamrocks", name: "Shamrocks", group: "Spring" },
  { id: "cherry-blossoms", name: "Cherry blossoms", group: "Spring" },
  { id: "bats-ghosts", name: "Bats & ghosts", group: "Fall" },
  { id: "confetti", name: "Confetti", group: "Anytime" },
  { id: "grad-caps", name: "Graduation caps", group: "Anytime" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
export type DecorationId = (typeof DECORATIONS)[number]["id"];
export type Look = { theme: ThemeId; decorations: DecorationId[] };

// What a teacher gets before they choose anything.
export const DEFAULT_LOOK: Look = { theme: "roll-call", decorations: [] };

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((t) => t.id === value);
}

export function isDecorationId(value: unknown): value is DecorationId {
  return DECORATIONS.some((d) => d.id === value);
}

// Puts decorations in the menu's order with no repeats, so the same choice
// is always saved the same way.
export function sortDecorations(ids: DecorationId[]): DecorationId[] {
  return DECORATIONS.map((d) => d.id).filter((id) => ids.includes(id));
}

// The database keeps the list as one piece of text: "snowfall,twinkle-lights"
// (empty text = none). These two turn the list into text and back.
export function decorationsToText(ids: DecorationId[]): string {
  return sortDecorations(ids).join(",");
}
export function decorationsFromText(text: unknown): DecorationId[] {
  if (typeof text !== "string") return [];
  // "none" was how "no decoration" was saved before stacking was added.
  return sortDecorations(text.split(",").filter(isDecorationId));
}

// Turns anything (a saved row, a value remembered by this computer) into a
// valid look: unknown parts are dropped or fall back to the default. Used when
// READING, so a theme or decoration that's later removed just disappears
// instead of breaking anything.
export function cleanLook(value: unknown): Look {
  const v = (value ?? {}) as { theme?: unknown; decoration?: unknown; decorations?: unknown };
  const decorations = Array.isArray(v.decorations)
    ? sortDecorations(v.decorations.filter(isDecorationId))
    : decorationsFromText(v.decoration); // a database row, or an older saved look
  return { theme: isThemeId(v.theme) ? v.theme : DEFAULT_LOOK.theme, decorations };
}
