// shared/looks.ts — the lists of themes and decorations a teacher can choose.
//
// Used by both sides: the page shows these choices in the Look menu, and the
// server refuses anything that isn't on these lists (so nobody can save a
// made-up value). To add a theme or decoration, add it here AND add its file
// (client/themes/ or client/decorations.tsx).

export const THEMES = [
  { id: "roll-call", name: "Roll Call" },
  { id: "daylight", name: "Daylight (test)" },
] as const;

export const DECORATIONS = [
  { id: "none", name: "None" },
  { id: "snowfall", name: "Snowfall" },
  { id: "twinkle-lights", name: "Twinkling lights" },
  { id: "falling-leaves", name: "Falling leaves" },
  { id: "light-glints", name: "Light glints" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
export type DecorationId = (typeof DECORATIONS)[number]["id"];
export type Look = { theme: ThemeId; decoration: DecorationId };

// What a teacher gets before they choose anything.
export const DEFAULT_LOOK: Look = { theme: "roll-call", decoration: "none" };

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((t) => t.id === value);
}

export function isDecorationId(value: unknown): value is DecorationId {
  return DECORATIONS.some((d) => d.id === value);
}

// Turns anything (an old saved value, a value from the browser) into a valid
// look: unknown parts fall back to the default. Used when READING, so a theme
// that's later removed from the list just shows Roll Call instead of breaking.
export function cleanLook(value: unknown): Look {
  const v = (value ?? {}) as { theme?: unknown; decoration?: unknown };
  return {
    theme: isThemeId(v.theme) ? v.theme : DEFAULT_LOOK.theme,
    decoration: isDecorationId(v.decoration) ? v.decoration : DEFAULT_LOOK.decoration,
  };
}
