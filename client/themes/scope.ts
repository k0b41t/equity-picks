// client/themes/scope.ts — limits a CSS rule to one theme.
// themeScope("vaporwave") gives :root[data-ep-theme="vaporwave"], so a rule
// that starts with it only applies while Vaporwave is the chosen theme.
// (Its own small file so theme files and themes/index.ts can both use it.)
import type { ThemeId } from "../../shared/looks";

export function themeScope(id: ThemeId): string {
  return `:root[data-ep-theme="${id}"]`;
}
