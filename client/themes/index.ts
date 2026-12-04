// client/themes/index.ts — every theme, gathered in one place.
//
// HOW THEMES WORK
// - roll-call.ts is the base stylesheet and the default look. It's always on
//   the page.
// - Every other theme is a file here that exports a short piece of CSS. Each
//   rule starts with themeScope("its-id"), so it only applies while that
//   theme is chosen. Usually it just changes the named color slots that
//   roll-call.ts sets up (--hi, --coin, --mark-done, --stage-bg, ...), plus
//   any fonts or shapes it wants to change.
// - Choosing a theme sets data-ep-theme="its-id" on the page's <html> tag
//   (see applyTheme below). Nothing reloads; the browser just switches.
//
// TO ADD A THEME: add its id and name to THEMES in shared/looks.ts (so the
// server accepts it), write client/themes/its-id.ts, and list it in
// THEME_STYLES below.
import { DEFAULT_LOOK, type ThemeId } from "../../shared/looks";
import { BLUEPRINT_CSS } from "./blueprint";
import { CHALKBOARD_CSS } from "./chalkboard";
import { COMIC_BOOK_CSS } from "./comic-book";
import { JACKPOT_CSS } from "./jackpot";
import { LEVEL_UP_CSS } from "./level-up";
import { LUCKY_REELS_CSS } from "./lucky-reels";
import { MIDNIGHT_LIBRARY_CSS } from "./midnight-library";
import { NEON_COAST_CSS } from "./neon-coast";
import { BASE_CSS } from "./roll-call";
import { VAPORWAVE_CSS } from "./vaporwave";
export { themeScope } from "./scope";

// Each theme's extra CSS. Roll Call needs none: it IS the base.
const THEME_STYLES: Record<ThemeId, string> = {
  "roll-call": "",
  vaporwave: VAPORWAVE_CSS,
  chalkboard: CHALKBOARD_CSS,
  "comic-book": COMIC_BOOK_CSS,
  "level-up": LEVEL_UP_CSS,
  blueprint: BLUEPRINT_CSS,
  "neon-coast": NEON_COAST_CSS,
  "midnight-library": MIDNIGHT_LIBRARY_CSS,
  jackpot: JACKPOT_CSS,
  "lucky-reels": LUCKY_REELS_CSS,
};

// The base stylesheet plus every theme's extra CSS, added to every page by
// client/index.tsx. All themes are small, so loading them all at once is
// what makes switching instant.
export const ALL_THEME_CSS = BASE_CSS + Object.values(THEME_STYLES).join("\n");

// Switches the page to a theme.
export function applyTheme(id: ThemeId) {
  document.documentElement.dataset.epTheme = id in THEME_STYLES ? id : DEFAULT_LOOK.theme;
}
