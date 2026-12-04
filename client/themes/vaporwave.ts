// client/themes/vaporwave.ts — "Vaporwave": a neon night city for the Pick
// screen, and a pastel retro-computer desktop for the Classes screen.
//
// THE PICK STAGE (night): a deep purple sky with CRT scanlines, a striped
// synthwave sun sinking behind a glowing grid floor that slowly rolls toward
// you, and the picked name lit up like a neon tube sign (with a slight
// cyan/magenta "glitch" offset). The Pick button is a neon ring.
// THE CLASSES PAPER (day): soft pink-to-aqua pastel with a faint grid; each
// section is a little retro "window" with a gradient title bar.
//
// FONTS (all SIL Open Font License, files and licenses in fonts/):
//   Tilt Neon   — names and headings (letters drawn like neon tubes)
//   Monoton     — the wordmark and the PICK button
//   VT323       — labels and counts (an old computer terminal)
// A browser downloads a font only when something on screen uses it, so
// teachers on other themes never download these.
//
// COLORS (this theme's own; contrast checked against the backgrounds):
//   night #0d0221 · chrome text #f9e7ff (17:1) · cyan #2de2e6 (12:1)
//   magenta #ff3cac (6.3:1) · sun yellow #ffd319 → hot pink #ff2975
//   paper text #2b0b4f on pastel (14:1) · paper magenta #b0136f (5.9:1)
//   paper teal #006a70 (5.6:1)
// Motion (the rolling grid) stops when "reduce motion" is on.
import { themeScope } from "./scope";

const t = themeScope("vaporwave");

export const VAPORWAVE_CSS = String.raw`
@font-face{font-family:"Tilt Neon";src:url(/fonts/tilt-neon.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Monoton";src:url(/fonts/monoton.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"VT323";src:url(/fonts/vt323.woff2) format("woff2");font-weight:400;font-display:swap}

${t}{
  --page:#0d0221;
  --vw-night:#0d0221; --vw-sky:#2a0b52; --vw-chrome:#f9e7ff; --vw-cyan:#2de2e6; --vw-magenta:#ff3cac;
  --vw-sun1:#ffd319; --vw-sun2:#ff2975; --vw-violet:#7b2ff7;
  --vw-ink:#2b0b4f; --vw-pink:#b0136f; --vw-teal:#006a70;
  --neon:"Tilt Neon","Fraunces",sans-serif; --tube:"Monoton","Tilt Neon",sans-serif; --term:"VT323","JetBrains Mono",monospace;
}

/* ═══════════ THE NIGHT STAGE (Pick screen, welcome page) ═══════════ */
${t} .ep-stage{
  --fg:var(--vw-chrome); --bg:var(--vw-night); --accent:var(--vw-magenta);
  --line:rgba(45,226,230,.45); --focus:var(--vw-cyan);
  --hi:var(--vw-cyan);
  --mark-done:var(--vw-magenta); --mark-now:var(--vw-cyan);
  --ghost:rgba(123,47,247,.75);
  --ring:var(--vw-cyan);
  --coin:var(--vw-night); --on-coin:var(--vw-chrome);
  --stage-bg:
    repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px),      /* CRT scanlines */
    radial-gradient(80% 50% at 50% 100%,rgba(255,41,117,.35) 0%,transparent 70%),     /* city glow on the horizon */
    linear-gradient(180deg,#0d0221 0%,#1a0638 45%,#2a0b52 72%,#3d0f5e 100%);
  overflow:hidden;
}

/* The sun: a big yellow-to-pink disc setting on the horizon (its lower half
   is hidden behind the grid floor), with the classic stripes cut across the
   part that still shows. */
${t} .ep-stage::before{content:"";position:absolute;z-index:-1;pointer-events:none;
  left:50%;bottom:24vh;width:min(42vh,36vw);aspect-ratio:1;transform:translate(-50%,50%);border-radius:50%;
  background:linear-gradient(180deg,var(--vw-sun1) 0%,#ff8a3d 45%,var(--vw-sun2) 75%,#c2186d 100%);
  box-shadow:0 0 80px 10px rgba(255,41,117,.45);
  -webkit-mask-image:linear-gradient(180deg,#000 0 24%,transparent 24% 26.5%,#000 26.5% 32%,transparent 32% 35.5%,#000 35.5% 40%,transparent 40% 44%,#000 44% 47.5%,transparent 47.5% 52%,#000 52%);
          mask-image:linear-gradient(180deg,#000 0 24%,transparent 24% 26.5%,#000 26.5% 32%,transparent 32% 35.5%,#000 35.5% 40%,transparent 40% 44%,#000 44% 47.5%,transparent 47.5% 52%,#000 52%);
  opacity:.9}

/* The grid floor: glowing magenta lines tilted back into the distance,
   slowly rolling toward you. (Replaces Roll Call's film grain.) */
${t} .ep-stage::after{content:"";position:absolute;z-index:-1;pointer-events:none;mix-blend-mode:normal;opacity:1;
  inset:auto -50% 0 -50%;height:24vh;
  background-image:
    linear-gradient(180deg,var(--vw-night) 0%,transparent 35%),
    repeating-linear-gradient(90deg,rgba(255,60,172,.75) 0 2px,transparent 2px 70px),
    repeating-linear-gradient(0deg,rgba(255,60,172,.75) 0 2px,transparent 2px 46px);
  background-color:#14052b;
  transform-origin:50% 0;transform:perspective(320px) rotateX(58deg);
  animation:vw-roll 3.2s linear infinite}
@keyframes vw-roll{from{background-position:0 0,0 0,0 0}to{background-position:0 0,0 0,0 46px}}

/* Header: the wordmark in neon tube letters. */
${t} .ep-stage .ep-mark{font-family:var(--tube);font-size:30px;letter-spacing:.04em;color:var(--vw-cyan);font-variation-settings:normal;
  text-shadow:0 0 6px var(--vw-cyan),0 0 18px rgba(45,226,230,.6)}
${t} .ep-stage .ep-mark i{font-style:normal;font-weight:400;color:var(--vw-magenta);text-shadow:0 0 6px var(--vw-magenta),0 0 18px rgba(255,60,172,.6)}
${t} .ep-stage .ep-mark span{display:none}
${t} .ep-stage .ep-tabs{border-color:rgba(45,226,230,.55);box-shadow:0 0 12px rgba(45,226,230,.25) inset}
${t} .ep-stage .ep-tabs button{font-family:var(--term);font-size:24px;font-weight:400;letter-spacing:.08em;text-transform:uppercase;padding:4px 20px}
${t} .ep-stage .ep-tabs button[aria-current]{background:var(--vw-cyan);color:var(--vw-night);box-shadow:0 0 14px var(--vw-cyan)}
${t} .ep-stage .ep-who,${t} .ep-stage .ep-linkbtn{font-family:var(--term);font-size:21px}

/* Class line: a terminal prompt. */
${t} .ep-stage .ep-classpick select{font-family:var(--neon);font-style:normal;font-size:clamp(26px,5.5vh,40px);border-bottom-color:var(--vw-magenta);
  text-shadow:0 0 10px rgba(249,231,255,.45)}
${t} .ep-stage .ep-classpick::before{content:">";position:absolute;left:-28px;bottom:8px;font-family:var(--term);font-size:34px;color:var(--vw-magenta)}
${t} .ep-stage .ep-classline{padding-left:76px}
${t} .ep-stage .ep-classpick::after{color:var(--vw-magenta)}
${t} .ep-stage .ep-meta{font-family:var(--term);font-size:21px;letter-spacing:.12em;color:var(--vw-cyan)}

/* The name: a neon sign. White-hot core, pink glow, and a faint cyan/magenta
   offset like a glitching screen. */
${t} .ep-stage .ep-label{font-family:var(--term);font-size:22px;letter-spacing:.25em}
${t} .ep-stage .ep-now{text-shadow:0 0 8px var(--vw-cyan)}
${t} .ep-stage .ep-now::after{box-shadow:0 0 8px var(--vw-cyan)}
/* Tilt Neon runs wide, so names are set a bit smaller than in Roll Call. */
${t} .ep-stage .ep-name{font-family:var(--neon);font-weight:400;font-variation-settings:normal;letter-spacing:.01em;line-height:1.02;
  font-size:clamp(48px,min(10.5vw,17vh),170px);
  color:#fff5fd;
  text-shadow:
    -3px 0 0 rgba(45,226,230,.75), 3px 0 0 rgba(255,60,172,.75),
    0 0 10px #ff9be0, 0 0 28px var(--vw-magenta), 0 0 60px rgba(255,60,172,.6)}
${t} .ep-stage .ep-name.is-long{font-size:clamp(40px,min(7.5vw,12vh),120px)}
${t} .ep-stage .ep-name.is-xlong{font-size:clamp(32px,min(5.5vw,9vh),90px)}
${t} .ep-stage .ep-name .ep-waiting{font-family:var(--term);font-style:normal;letter-spacing:.06em;color:var(--vw-cyan);
  text-shadow:0 0 10px var(--vw-cyan)}
${t} .ep-stage .ep-waiting::after{content:"_";animation:vw-cursor 1.2s steps(1) infinite}
@keyframes vw-cursor{50%{opacity:0}}
${t} .ep-stage .ep-then b{font-family:var(--neon);font-style:normal;color:var(--vw-cyan);text-shadow:0 0 12px rgba(45,226,230,.7)}

/* The big number behind the name: a slanted outline in violet neon. */
${t} .ep-stage .ep-ghost{font-family:var(--neon);font-weight:400;font-style:normal;transform:translateY(-54%) skewX(-12deg);
  -webkit-text-stroke:2px var(--ghost);filter:drop-shadow(0 0 10px rgba(123,47,247,.7))}

/* The Pick button: a dark disc inside a glowing magenta + cyan neon ring. */
${t} .ep-stage .ep-coin text{font-family:var(--term);font-size:19px;letter-spacing:.22em;filter:drop-shadow(0 0 4px var(--vw-cyan))}
${t} .ep-stage .ep-pick{border:3px solid var(--vw-magenta);
  box-shadow:0 0 0 6px var(--vw-night),0 0 0 9px var(--vw-cyan),0 0 22px 6px rgba(255,60,172,.75),0 0 40px 12px rgba(45,226,230,.35),
    inset 0 0 26px rgba(255,60,172,.55)}
${t} .ep-stage .ep-pick .ep-pick-word{font-family:var(--tube);font-style:normal;font-weight:400;font-size:calc(var(--coin-size) * .18);letter-spacing:.02em;
  color:#fff5fd;text-shadow:0 0 6px #ff9be0,0 0 18px var(--vw-magenta)}
${t} .ep-stage .ep-pick .ep-pick-key{font-family:var(--term);font-size:20px;border-top-color:var(--vw-cyan);color:var(--vw-cyan)}

/* The tally: a neon equalizer. */
${t} .ep-stage .ep-count{font-family:var(--term);font-size:21px}
${t} .ep-stage .ep-count b{font-family:var(--term);font-weight:400;font-size:clamp(34px,8vh,60px);line-height:.9;text-shadow:0 0 12px currentColor}
${t} .ep-stage .ep-count.is-right b{color:var(--vw-magenta)}
${t} .ep-stage .ep-marks i{border-radius:2px;border-color:rgba(123,47,247,.8);background:rgba(13,2,33,.6)}
${t} .ep-stage .ep-marks i.is-done{background:var(--vw-magenta);border-color:var(--vw-magenta);box-shadow:0 0 10px var(--vw-magenta)}
${t} .ep-stage .ep-marks i.is-now{background:var(--vw-cyan);border-color:var(--vw-cyan);box-shadow:0 0 16px var(--vw-cyan)}
${t} .ep-stage .ep-switch{font-family:var(--term);font-size:20px;background:rgba(13,2,33,.6)}
${t} .ep-stage .ep-switch b{color:var(--vw-magenta)}

/* Welcome page and empty states. */
${t} .ep-stage .ep-welcome h2,${t} .ep-stage .ep-empty h2{font-family:var(--neon);font-weight:400;font-variation-settings:normal;letter-spacing:0;
  color:#fff5fd;text-shadow:0 0 10px #ff9be0,0 0 30px var(--vw-magenta)}
${t} .ep-stage .ep-welcome h2 i,${t} .ep-stage .ep-empty h2 i{font-style:normal;color:var(--vw-cyan);text-shadow:0 0 10px var(--vw-cyan),0 0 30px var(--vw-cyan)}
${t} .ep-stage .ep-welcome p{font-family:var(--term);font-size:26px;letter-spacing:.03em}
${t} .ep-stage .ep-btn{border-radius:4px;font-family:var(--term);font-size:24px;font-weight:400;letter-spacing:.06em;text-transform:uppercase}
${t} .ep-stage .ep-btn.is-primary{background:var(--vw-magenta);border-color:var(--vw-magenta);color:var(--vw-night);box-shadow:0 0 18px var(--vw-magenta)}

/* ═══════════ THE PASTEL DESKTOP (Classes screen) ═══════════ */
${t} .ep-paper{
  --fg:var(--vw-ink); --bg:#fbf3ff; --accent:var(--vw-pink); --line:rgba(43,11,79,.28); --focus:var(--vw-ink);
  background:
    linear-gradient(rgba(43,11,79,.06) 1px,transparent 1px) 0 0/40px 40px,
    linear-gradient(90deg,rgba(43,11,79,.06) 1px,transparent 1px) 0 0/40px 40px,
    linear-gradient(135deg,#ffd6f2 0%,#f3e5ff 45%,#d4f7f7 100%);
}
${t} .ep-paper .ep-mark{font-family:var(--tube);font-size:30px;color:var(--vw-teal)}
${t} .ep-paper .ep-mark i{font-style:normal;font-weight:400;color:var(--vw-pink)}
${t} .ep-paper .ep-mark span{display:none}
${t} .ep-paper .ep-tabs button{font-family:var(--term);font-size:24px;font-weight:400;letter-spacing:.08em;text-transform:uppercase;padding:4px 20px}
${t} .ep-paper .ep-who,${t} .ep-paper .ep-linkbtn{font-family:var(--term);font-size:21px}

${t} .ep-paper h2.ep-big{font-family:var(--neon);font-weight:400;font-size:52px;letter-spacing:0}
${t} .ep-paper h2.ep-big i{font-style:normal;color:var(--vw-pink)}

/* The class list: a retro window. */
${t} .ep-classlist{border:2px solid var(--vw-ink);border-radius:6px;background:#fbf3ff;box-shadow:6px 6px 0 rgba(43,11,79,.85);overflow:hidden}
${t} .ep-classlist b{font-family:var(--neon);font-weight:400;font-size:26px}
${t} .ep-classlist span{font-family:var(--term);font-size:20px}
${t} .ep-classlist button{border-bottom-color:rgba(43,11,79,.2)}
${t} .ep-classlist button[aria-current]{border-radius:0;background:linear-gradient(90deg,#7b2ff7,#ff3cac);color:#fff}
${t} .ep-classlist button[aria-current] span{color:#fff}
${t} .ep-addclass{border-radius:6px;font-family:var(--term);font-size:24px;font-weight:400;letter-spacing:.06em;text-transform:uppercase;background:rgba(255,255,255,.5)}
/* "New class" while it's the one being shown: same look as a chosen class. */
${t} .ep-addclass[aria-current]{border-style:solid;border-color:var(--vw-ink);background:linear-gradient(90deg,#7b2ff7,#ff3cac);color:#fff;
  box-shadow:6px 6px 0 rgba(43,11,79,.85)}

/* Each section is a window: a gradient title bar (the heading) with three
   little window buttons, on a light body with a hard shadow. */
${t} .ep-paper .ep-panel{position:relative;border:2px solid var(--vw-ink);border-radius:6px;background:#fbf3ff;
  padding:0 18px 18px;box-shadow:6px 6px 0 rgba(43,11,79,.85)}
${t} .ep-paper .ep-panel > h2,${t} .ep-paper .ep-panel > h3{margin:0 -18px 4px;padding:6px 96px 6px 14px;
  font-family:var(--term);font-weight:400;font-size:26px;letter-spacing:.08em;text-transform:uppercase;color:#fff;
  background:linear-gradient(90deg,#7b2ff7,#ff3cac 60%,#ff8a3d);border-bottom:2px solid var(--vw-ink)}
${t} .ep-paper .ep-panel::before{content:"";position:absolute;top:11px;right:14px;width:68px;height:18px;pointer-events:none;
  background:
    linear-gradient(#fbf3ff,#fbf3ff) 0 0/18px 18px no-repeat,
    linear-gradient(#fbf3ff,#fbf3ff) 25px 0/18px 18px no-repeat,
    linear-gradient(#fbf3ff,#fbf3ff) 50px 0/18px 18px no-repeat}
${t} .ep-paper .ep-field > label{font-family:var(--term);font-size:21px;letter-spacing:.12em}
${t} .ep-paper .ep-hint{font-size:18px}
${t} .ep-paper .ep-input{border-radius:4px;border-color:var(--vw-ink);background:#fff}
${t} .ep-paper .ep-input.is-title{font-family:var(--neon);font-style:normal;font-size:36px;background:none}
/* The names box: lined paper with a hot-pink margin, in the terminal font. */
${t} .ep-paper .ep-lined{font-family:var(--term);font-size:26px;border-radius:4px;
  background:linear-gradient(90deg,transparent 40px,var(--vw-magenta) 40px,var(--vw-magenta) 42px,transparent 42px),
    repeating-linear-gradient(#fff 0 39px,rgba(123,47,247,.25) 39px 40px);
  background-color:#fff;background-attachment:local}
${t} .ep-paper .ep-students .ep-student-name,${t} .ep-paper .ep-students .ep-input{font-family:var(--neon);font-size:24px}

/* Buttons: chunky retro keys with a hard shadow that press down. */
${t} .ep-paper .ep-btn{border-radius:4px;font-family:var(--term);font-size:22px;font-weight:400;letter-spacing:.06em;text-transform:uppercase;
  background:#fff;box-shadow:3px 3px 0 var(--vw-ink);transition:transform .05s,box-shadow .05s}
${t} .ep-paper .ep-btn:active:not(:disabled){transform:translate(3px,3px);box-shadow:none}
${t} .ep-paper .ep-btn.is-primary{background:linear-gradient(90deg,#7b2ff7,#c2186d);color:#fff}
${t} .ep-paper .ep-btn.is-danger{color:var(--vw-pink);border-color:var(--vw-pink);box-shadow:3px 3px 0 var(--vw-pink)}
${t} .ep-paper .ep-btn.is-danger.is-solid{background:var(--vw-pink);color:#fff}
${t} .ep-paper .ep-csv{border-radius:6px;border-color:rgba(43,11,79,.35);background:rgba(255,255,255,.4)}
${t} .ep-paper .ep-msg{border-radius:4px;background:#fff}

/* The Look menu's panel, as a little window too. */
${t} .ep-lookpanel{border-radius:6px;font-family:var(--term)}
${t} .ep-choices legend{font-family:var(--term);font-size:20px}
${t} .ep-choice span{font-family:var(--term);font-size:21px;font-weight:400;border-radius:4px;letter-spacing:.04em}

/* "Reduce motion": the grid floor stops rolling, the cursor stops blinking. */
@media (prefers-reduced-motion:reduce){
  ${t} .ep-stage::after,${t} .ep-stage .ep-waiting::after{animation:none}
}
`;
