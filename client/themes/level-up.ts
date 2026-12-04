// client/themes/level-up.ts — "Level Up": the app as a holographic game HUD
// inside a virtual-reality world. (Original design; no references to any
// film, game or character.)
//
// THE PICK STAGE: a dark digital void with a faint hexagon grid, two soft
// light orbs, glowing HUD corner brackets around the screen, and a slow scan
// line drifting down. The name sits on an iridescent "player card" in bold
// sci-fi lettering with a rainbow-foil shimmer. The Pick button is a hexagon
// with a holographic edge, and the tally is a glowing XP bar.
// THE CLASSES PAPER: a bright character-select menu: pale silver-blue with a
// pastel holographic sheen, frosted glass panels with foil edges, and
// pixel-font headings.
//
// FONTS (SIL Open Font License, files and licenses in fonts/):
//   Orbitron       — names, headings, buttons (geometric sci-fi lettering)
//   Press Start 2P — small HUD labels (classic pixel game type)
// A browser only downloads these while the Level Up theme is in use.
//
// COLORS (contrast checked):
//   void #070b1a · text #e8f4ff (18:1) · cyan #3ef2ff (14:1) · magenta
//   #ff5ad9 (7:1) · gold #ffd166 (13:1) — all on the void
//   paper text #0b1430 on #eef3ff (17:1) · navy buttons #0b1a3a with cyan
//   text (12:1) · danger #b0164f with white (7:1)
// Motion (scan line, card shimmer) stops when "reduce motion" is on, and
// nothing flashes.
import { themeScope } from "./scope";

const t = themeScope("level-up");

// The rainbow-foil gradient used on edges, the name and the XP bar.
const FOIL = "linear-gradient(110deg,#3ef2ff 0%,#8f7bff 25%,#ff5ad9 50%,#ffd166 75%,#3ef2ff 100%)";

// A faint hexagon grid (a small tile that repeats).
const HEX = (color: string) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='97' viewBox='0 0 56 97'%3E%3Cpath d='M28 0 56 16v33L28 65 0 49V16zM28 65v32M0 16l-28-16M56 16l28-16' fill='none' stroke='${color}' stroke-width='1'/%3E%3C/svg%3E")`;

export const LEVEL_UP_CSS = String.raw`
@font-face{font-family:"Orbitron";src:url(/fonts/orbitron.woff2) format("woff2");font-weight:400 900;font-display:swap}
@font-face{font-family:"Press Start 2P";src:url(/fonts/press-start-2p.woff2) format("woff2");font-weight:400;font-display:swap}

${t}{
  --page:#070b1a;
  --lu-void:#070b1a; --lu-text:#e8f4ff; --lu-cyan:#3ef2ff; --lu-magenta:#ff5ad9; --lu-gold:#ffd166; --lu-violet:#8f7bff;
  --lu-ink:#0b1430; --lu-navy:#0b1a3a; --lu-danger:#b0164f; --lu-foil:${FOIL};
  --sci:"Orbitron","Instrument Sans",sans-serif; --pixel:"Press Start 2P","JetBrains Mono",monospace;
}

/* ═══════════ THE HUD (Pick screen, welcome page) ═══════════ */
${t} .ep-stage{
  --fg:var(--lu-text); --bg:var(--lu-void); --accent:var(--lu-cyan);
  --line:rgba(62,242,255,.4); --focus:var(--lu-gold);
  --hi:var(--lu-cyan);
  --mark-done:var(--lu-cyan); --mark-now:#fff;
  --ghost:rgba(143,123,255,.45);
  --ring:var(--lu-cyan);
  --coin:transparent; --on-coin:#fff;
  --stage-bg:
    radial-gradient(40% 50% at 12% 20%,rgba(143,123,255,.28),transparent 70%),
    radial-gradient(45% 55% at 92% 85%,rgba(255,90,217,.2),transparent 70%),
    ${HEX("rgba(62,242,255,.10)")} 0 0/56px 97px,
    radial-gradient(120% 100% at 50% 50%,#0c1430 0%,#070b1a 70%);
}
/* A slow scan line drifting down the screen (a soft band, never a flash). */
${t} .ep-stage::before{content:"";position:absolute;z-index:-1;pointer-events:none;left:0;right:0;top:0;height:18vh;
  background:linear-gradient(180deg,transparent,rgba(62,242,255,.07) 70%,rgba(62,242,255,.22) 98%,transparent);
  animation:lu-scan 7s linear infinite}
@keyframes lu-scan{from{transform:translateY(-20vh)}to{transform:translateY(110vh)}}
/* HUD corner brackets framing the screen (replaces Roll Call's grain). */
${t} .ep-stage::after{opacity:.9;mix-blend-mode:normal;inset:10px;
  background:
    linear-gradient(var(--lu-cyan),var(--lu-cyan)) top left/46px 3px no-repeat,
    linear-gradient(var(--lu-cyan),var(--lu-cyan)) top left/3px 46px no-repeat,
    linear-gradient(var(--lu-cyan),var(--lu-cyan)) top right/46px 3px no-repeat,
    linear-gradient(var(--lu-cyan),var(--lu-cyan)) top right/3px 46px no-repeat,
    linear-gradient(var(--lu-magenta),var(--lu-magenta)) bottom left/46px 3px no-repeat,
    linear-gradient(var(--lu-magenta),var(--lu-magenta)) bottom left/3px 46px no-repeat,
    linear-gradient(var(--lu-magenta),var(--lu-magenta)) bottom right/46px 3px no-repeat,
    linear-gradient(var(--lu-magenta),var(--lu-magenta)) bottom right/3px 46px no-repeat;
  filter:drop-shadow(0 0 6px rgba(62,242,255,.6))}

/* Header: the wordmark in foil, HUD-style tabs. */
${t} .ep-mark{font-family:var(--sci);font-weight:900;font-size:30px;letter-spacing:.06em;text-transform:uppercase;font-variation-settings:normal}
${t} .ep-stage .ep-mark{color:var(--lu-text)}
${t} .ep-mark i{font-style:normal;font-weight:900;color:transparent;background:var(--lu-foil);-webkit-background-clip:text;background-clip:text}
${t} .ep-mark span{display:none}
${t} .ep-tabs{border-radius:4px}
${t} .ep-tabs button{border-radius:2px;font-family:var(--sci);font-weight:700;font-size:18px;letter-spacing:.12em;text-transform:uppercase}
${t} .ep-stage .ep-tabs button[aria-current]{background:var(--lu-cyan);color:var(--lu-void);box-shadow:0 0 14px rgba(62,242,255,.7)}
${t} .ep-who,${t} .ep-linkbtn{font-family:var(--sci);font-weight:500;font-size:16px;letter-spacing:.04em}
${t} .ep-iconbtn{border-radius:6px}

/* Class line and small labels: pixel HUD type. */
${t} .ep-stage .ep-classpick select{font-family:var(--sci);font-style:normal;font-weight:700;letter-spacing:.04em;font-size:clamp(22px,4.5vh,34px);
  border-bottom:2px solid var(--lu-cyan)}
${t} .ep-stage .ep-classpick::before{content:"▶";position:absolute;left:-30px;bottom:12px;font-size:18px;color:var(--lu-magenta)}
${t} .ep-stage .ep-classline{padding-left:80px}
${t} .ep-label,${t} .ep-meta{font-family:var(--pixel);font-size:16px;letter-spacing:.08em;line-height:1.5}
${t} .ep-stage .ep-meta{color:var(--lu-gold)}

/* The player card: a translucent HUD panel with a foil edge and cut corners. */
${t} .ep-stage .ep-callout{margin:min(14px,1.6vh) 48px 0;padding:min(18px,2vh) 40px;overflow:hidden;
  border:2px solid transparent;border-radius:4px;
  background:linear-gradient(rgba(10,16,40,.78),rgba(10,16,40,.78)) padding-box,var(--lu-foil) border-box;
  clip-path:polygon(28px 0,100% 0,100% calc(100% - 28px),calc(100% - 28px) 100%,0 100%,0 28px);
  box-shadow:inset 0 0 60px rgba(62,242,255,.08)}
${t} .ep-stage .ep-now{color:var(--lu-cyan);text-shadow:0 0 8px rgba(62,242,255,.7)}
${t} .ep-stage .ep-now::before{content:"▶";margin-right:-4px;color:var(--lu-magenta)}
${t} .ep-stage .ep-now::after{background:var(--lu-foil);height:3px}

/* The name: bold sci-fi letters filled with slowly drifting rainbow foil. */
${t} .ep-stage .ep-name{font-family:var(--sci);font-weight:900;font-variation-settings:normal;letter-spacing:.02em;line-height:1.02;
  font-size:clamp(44px,min(10vw,17vh),168px);
  color:transparent;background:var(--lu-foil);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;
  text-shadow:none;filter:drop-shadow(0 0 14px rgba(143,123,255,.45));animation:lu-foil 9s ease-in-out infinite alternate}
@keyframes lu-foil{from{background-position:0% 50%}to{background-position:100% 50%}}
${t} .ep-stage .ep-name.is-long{font-size:clamp(36px,min(7vw,11.5vh),116px)}
${t} .ep-stage .ep-name.is-xlong{font-size:clamp(28px,min(5vw,8.5vh),84px)}
${t} .ep-stage .ep-name .ep-waiting{font-family:var(--pixel);font-size:clamp(18px,3.4vh,28px);color:var(--lu-text);
  -webkit-text-fill-color:var(--lu-text);letter-spacing:.04em}
${t} .ep-stage .ep-then b{font-family:var(--sci);font-style:normal;font-weight:700;color:var(--lu-gold);letter-spacing:.03em;
  font-size:clamp(20px,4.4vh,34px);text-shadow:0 0 10px rgba(255,209,102,.45)}

/* The big number: a faint violet hologram outline. */
${t} .ep-stage .ep-ghost{font-family:var(--sci);font-weight:900;right:20px;-webkit-text-stroke:2px var(--ghost);opacity:.6;
  filter:drop-shadow(0 0 12px rgba(143,123,255,.5))}

/* The Pick button: a hexagon with a holographic edge and a dark glass face. */
${t} .ep-stage .ep-coin{right:28px;bottom:8px}
${t} .ep-stage .ep-coin text{font-family:var(--pixel);font-size:12px;letter-spacing:.06em}
${t} .ep-stage .ep-pick{width:calc(var(--coin-size) * .74);height:calc(var(--coin-size) * .74);background:transparent;border-radius:0;
  box-shadow:none;filter:drop-shadow(0 0 14px rgba(62,242,255,.55)) drop-shadow(0 0 26px rgba(255,90,217,.3))}
${t} .ep-stage .ep-pick::before,${t} .ep-stage .ep-pick::after{content:"";position:absolute;
  clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)}
${t} .ep-stage .ep-pick::before{inset:0;background:var(--lu-foil)}
${t} .ep-stage .ep-pick::after{inset:5px;background:radial-gradient(circle at 50% 35%,#1c2a5c,#0a1028 75%)}
${t} .ep-stage .ep-pick > *{position:relative;z-index:1}
${t} .ep-stage .ep-pick:hover:not(:disabled)::after{background:radial-gradient(circle at 50% 35%,#26397a,#0d1534 75%)}
${t} .ep-stage .ep-pick .ep-pick-word{font-family:var(--sci);font-style:normal;font-weight:900;letter-spacing:.08em;text-transform:uppercase;
  font-size:calc(var(--coin-size) * .13);color:#fff;text-shadow:0 0 10px rgba(62,242,255,.8)}
${t} .ep-stage .ep-pick .ep-pick-key{font-family:var(--pixel);font-size:16px;letter-spacing:.04em;color:var(--lu-cyan);border-top:2px solid var(--lu-cyan)}

/* The tally: an XP bar. Earned segments fill with foil (one continuous
   gradient across the whole bar); the current one glows white. */
${t} .ep-stage .ep-count{font-family:var(--pixel);font-size:16px;letter-spacing:.06em;line-height:1.6}
${t} .ep-stage .ep-count b{font-family:var(--sci);font-weight:900;letter-spacing:.02em;color:var(--lu-cyan);text-shadow:0 0 12px rgba(62,242,255,.6)}
${t} .ep-stage .ep-count.is-right b{color:var(--lu-magenta);text-shadow:0 0 12px rgba(255,90,217,.6)}
${t} .ep-stage .ep-marks{gap:3px;align-items:center;padding:6px;border:2px solid rgba(62,242,255,.45);border-radius:3px;background:rgba(10,16,40,.7);
  height:min(48px,6vh)}
/* Slanted with clip-path (not a transform), so the foil can stay one
   smooth sweep across the whole bar. */
${t} .ep-stage .ep-marks i{height:100%;border:0;border-radius:0;clip-path:polygon(30% 0,100% 0,70% 100%,0 100%);background:rgba(62,242,255,.14)}
${t} .ep-stage .ep-marks i.is-done{background:var(--lu-foil);background-attachment:fixed}
${t} .ep-stage .ep-marks i.is-now{height:100%;background:#fff;box-shadow:none}
${t} .ep-stage .ep-marks{filter:drop-shadow(0 0 6px rgba(62,242,255,.35))}
${t} .ep-stage .ep-switch{font-family:var(--pixel);font-size:16px;letter-spacing:.04em;border-radius:4px}
${t} .ep-stage .ep-switch b{color:var(--lu-gold)}

/* Welcome page and empty states. */
${t} .ep-stage .ep-welcome h2,${t} .ep-stage .ep-empty h2{font-family:var(--sci);font-weight:900;font-variation-settings:normal;letter-spacing:.02em;
  text-transform:uppercase;font-size:clamp(36px,min(6.5vw,10vh),96px);line-height:1.05}
${t} .ep-stage .ep-welcome h2 i,${t} .ep-stage .ep-empty h2 i{font-style:normal;font-weight:900;color:transparent;background:var(--lu-foil);
  -webkit-background-clip:text;background-clip:text}
${t} .ep-stage .ep-welcome p{font-family:var(--sci);font-weight:500;letter-spacing:.02em}
${t} .ep-stage .ep-welcome p.ep-label{font-family:var(--pixel);color:var(--lu-gold)}
${t} .ep-stage .ep-welcome .ep-marks{height:min(36px,4.5vh);max-width:520px}

/* Buttons: angular HUD keys. */
${t} .ep-btn{border-radius:3px;font-family:var(--sci);font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:17px}
${t} .ep-stage .ep-btn.is-primary{background:var(--lu-cyan);border-color:var(--lu-cyan);color:var(--lu-void);box-shadow:0 0 16px rgba(62,242,255,.6)}

/* ═══════════ CHARACTER SELECT (Classes screen) ═══════════ */
${t} .ep-paper{
  --fg:var(--lu-ink); --bg:#f5f8ff; --accent:#5b3fd6; --line:rgba(11,20,48,.28); --focus:#5b3fd6;
  background:
    ${HEX("rgba(11,20,48,.07)")} 0 0/56px 97px,
    radial-gradient(60% 60% at 10% 0%,rgba(62,242,255,.28),transparent 70%),
    radial-gradient(55% 60% at 100% 100%,rgba(255,90,217,.22),transparent 70%),
    linear-gradient(135deg,#eef3ff,#f4eeff 50%,#fff6e3);
}
${t} .ep-paper .ep-mark{color:var(--lu-ink)}
${t} .ep-paper .ep-tabs button[aria-current]{background:var(--lu-navy);color:var(--lu-cyan)}
${t} .ep-paper h2.ep-big{font-family:var(--sci);font-weight:900;font-size:clamp(30px,4vw,46px);letter-spacing:.04em;text-transform:uppercase}
${t} .ep-paper h2.ep-big i{font-style:normal;color:#5b3fd6}

/* Panels: frosted glass with a holographic foil edge and cut corners. */
${t} .ep-paper .ep-panel,${t} .ep-classlist{border:2px solid transparent;border-radius:4px;
  background:linear-gradient(rgba(255,255,255,.95),rgba(255,255,255,.95)) padding-box,var(--lu-foil) border-box;
  box-shadow:0 10px 30px rgba(11,20,48,.12)}
${t} .ep-paper .ep-panel{padding:16px 22px 22px;clip-path:polygon(18px 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%,0 18px)}
${t} .ep-paper .ep-panel > h2,${t} .ep-paper .ep-panel > h3{font-family:var(--pixel);font-weight:400;font-size:18px;letter-spacing:.06em;line-height:1.5;
  text-transform:uppercase;border-bottom:2px solid rgba(11,20,48,.15);padding-bottom:10px}
${t} .ep-paper .ep-panel > h2::before,${t} .ep-paper .ep-panel > h3::before{content:"▶ ";color:#5b3fd6}
${t} .ep-classlist{padding:6px}
${t} .ep-classlist b{font-family:var(--sci);font-weight:700;font-size:21px;letter-spacing:.02em}
${t} .ep-classlist span{font-family:var(--sci);font-weight:600;font-size:16px}
${t} .ep-classlist button{border-radius:3px;border-bottom-color:rgba(11,20,48,.12)}
${t} .ep-classlist button[aria-current]{background:var(--lu-navy);color:#fff;box-shadow:inset 6px 0 0 var(--lu-cyan)}
${t} .ep-classlist button[aria-current] span{color:var(--lu-cyan)}
${t} .ep-addclass{border-radius:3px;border-color:var(--lu-ink);font-family:var(--sci);font-weight:700;letter-spacing:.08em;text-transform:uppercase;background:rgba(255,255,255,.6)}
${t} .ep-addclass[aria-current]{border-style:solid;background:var(--lu-navy);border-color:var(--lu-navy);color:var(--lu-cyan)}
${t} .ep-paper .ep-field > label{font-family:var(--pixel);font-size:16px;letter-spacing:.04em;line-height:1.6}
${t} .ep-paper .ep-input{border-radius:3px;border-color:rgba(11,20,48,.55)}
${t} .ep-paper .ep-input.is-title{font-family:var(--sci);font-style:normal;font-weight:700;font-size:30px;letter-spacing:.02em}
${t} .ep-paper .ep-lined{border-radius:3px;box-shadow:0 0 0 2px rgba(11,20,48,.5);
  background:linear-gradient(90deg,transparent 40px,#8f7bff 40px,#8f7bff 42px,transparent 42px),
    repeating-linear-gradient(#fff 0 39px,rgba(62,180,220,.28) 39px 40px);background-color:#fff;background-attachment:local}
${t} .ep-paper .ep-students .ep-student-name,${t} .ep-paper .ep-students .ep-input{font-family:var(--sci);font-weight:600;font-size:21px;letter-spacing:.02em}
${t} .ep-paper .ep-btn{background:#fff;border-color:var(--lu-ink)}
${t} .ep-paper .ep-btn.is-primary{background:var(--lu-navy);border-color:var(--lu-navy);color:var(--lu-cyan)}
${t} .ep-paper .ep-btn.is-danger{border-color:var(--lu-danger);color:var(--lu-danger)}
${t} .ep-paper .ep-btn.is-danger.is-solid{background:var(--lu-danger);color:#fff}
${t} .ep-paper .ep-csv{border-radius:3px}
${t} .ep-msg{border-radius:3px}

/* The Look menu. */
${t} .ep-lookpanel{border-radius:4px;font-family:var(--sci)}
${t} .ep-choices legend{font-family:var(--pixel);font-size:16px}
${t} .ep-choice span{border-radius:3px;font-family:var(--sci);font-weight:600;font-size:16px;letter-spacing:.03em}

/* "Reduce motion": the scan line and foil shimmer stop. */
@media (prefers-reduced-motion:reduce){
  ${t} .ep-stage::before,${t} .ep-stage .ep-name{animation:none}
}
`;
