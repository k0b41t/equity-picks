// client/themes/daylight.ts — "Daylight", a TEST theme.
//
// It exists to prove that theme switching works end to end. It will be
// replaced by the real themes we design one at a time.
//
// What it changes: the Pick stage turns light (light gold with a soft gold
// glow) and its type turns dark maroon; maroon becomes the highlight color,
// the tally fills in maroon, and the Pick coin turns dark maroon with light
// gold letters. The Classes paper is left as it is.
// Contrast (checked): dark maroon on light gold 13.8:1; maroon on light
// gold 5.4:1; light gold on dark maroon (the coin) 13.8:1.
import { themeScope } from "./scope";

const t = themeScope("daylight");

export const DAYLIGHT_CSS = String.raw`
${t}{--page:var(--cream)}
${t} .ep-stage{
  --fg:var(--night); --bg:var(--cream); --accent:var(--ember); --line:rgba(75,13,19,.3); --focus:var(--night);
  --hi:var(--ember);
  --mark-done:var(--ember);
  --mark-now:var(--night);
  --ghost:rgba(253,178,45,.95);
  --ring:var(--night);
  --coin:var(--night);
  --on-coin:var(--cream);
  --deco-1:var(--gold); --deco-2:var(--ember); --deco-3:var(--night);
  --stage-bg:
    radial-gradient(110% 90% at 90% 110%,rgba(253,178,45,.55) 0%,rgba(253,178,45,0) 55%),
    radial-gradient(60% 50% at 0% 0%,rgba(253,178,45,.35) 0%,rgba(253,178,45,0) 60%),
    var(--cream);
}
/* The film grain is made for dark backgrounds; it would look dirty here. */
${t} .ep-stage::after{display:none}
${t} .ep-name{text-shadow:none}
`;
