// client/themes/blueprint.ts — "Blueprint": the app as an architectural
// drawing.
//
// THE PICK STAGE (the blueprint): cyan-blue paper with a fine drafting grid
// (thin lines every 24px, heavier every 120px) and a double-line drawing
// border. The header is the drawing's title block: a row of ruled boxes. A
// faint compass construction (circle and crosshairs) sits behind the name.
// The name is hand-lettered in architect's lettering, with a dimension line
// measured underneath it, like a wall on a floor plan. The Pick button is a
// section-cut marker (a circle split by a line, with an arrow), and the tally
// is an architectural scale bar, with a tick under every fifth segment.
// THE CLASSES PAPER (the drafting table): cream vellum on a non-photo-blue
// grid, with each section drawn as a numbered sheet (A-1, A-2 ...) with an
// ink border and a hatched heading strip, and stencil shapes in the margin.
//
// FONTS (SIL Open Font License, files and licenses in fonts/):
//   Architects Daughter — names and headings (hand lettering, like an architect's)
//   JetBrains Mono      — labels and notes (already used by Roll Call)
// A browser only downloads Architects Daughter while this theme is in use.
//
// COLORS (contrast checked):
//   blueprint #0d4686 · white lines/text #ffffff (9.9:1) · yellow
//   highlight #ffe27a (8.3:1) · light blue #b9e0ff (7.6:1)
//   vellum #f6f3ea with ink #12305a (11.6:1) · blue #1f5fae with white (6.2:1)
import { themeScope } from "./scope";

const t = themeScope("blueprint");

// A drafting grid: thin lines every `minor` px, heavier every `major` px.
const GRID = (thin: string, thick: string, minor = 24, major = 120) => [
  `linear-gradient(${thick} 1px,transparent 1px) 0 0/${major}px ${major}px`,
  `linear-gradient(90deg,${thick} 1px,transparent 1px) 0 0/${major}px ${major}px`,
  `linear-gradient(${thin} 1px,transparent 1px) 0 0/${minor}px ${minor}px`,
  `linear-gradient(90deg,${thin} 1px,transparent 1px) 0 0/${minor}px ${minor}px`,
].join(",");

// Diagonal hatching, like a cut wall in a section drawing.
const HATCH = (color: string) => `repeating-linear-gradient(-45deg,${color} 0 1.5px,transparent 1.5px 9px)`;


// ── Drawings for the sheet ──────────────────────────────────────────────
// Small original line drawings, used as background images (so screen
// readers skip them). White strokes; the CSS sets how faint they are.
const svg = (w: number, h: number, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' font-family='monospace' font-size='14'>${body}</svg>`,
  )}")`;

// A center line: long dash, short dash (how engineers mark an axis).
const CENTER = "stroke-dasharray='22 6 4 6' stroke-width='1.2'";
// A hidden line: short even dashes (an edge you can't see from this side).
const HIDDEN = "stroke-dasharray='7 6'";

// The compass construction behind the name: two circles and center lines.
const COMPASS = svg(400, 400, `
  <circle cx='200' cy='200' r='196' stroke-dasharray='5 7' stroke-width='1.5'/>
  <circle cx='200' cy='200' r='62' stroke-width='1.2'/>
  <path d='M0 200H400M200 0V400' ${CENTER}/>
  <path d='M200 200L339 61' stroke-width='1.2'/><text x='268' y='118' stroke='none' fill='white' transform='rotate(-45 268 118)'>R 196</text>`);

// An isometric cube: visible edges solid, the hidden back edges dashed,
// with a drilled hole (and its center lines) on the top face.
const CUBE = svg(220, 220, `
  <path d='M110 20 180 60 110 100 40 60Z M180 60V140L110 180 40 140V60 M110 100V180'/>
  <path d='M110 20V100M110 100 180 140M110 100 40 140' ${HIDDEN} stroke-width='1.5'/>
  <ellipse cx='110' cy='60' rx='26' ry='15'/>
  <path d='M70 60H150M110 36V84' ${CENTER}/>`);

// A gear, as if traced around a drafting stencil: 12 teeth and a bore.
function gearPath(teeth: number, outer: number, inner: number, cx: number, cy: number): string {
  const points: string[] = [];
  for (let i = 0; i < teeth * 4; i++) {
    const angle = (i / (teeth * 4)) * Math.PI * 2;
    const radius = i % 4 < 2 ? outer : inner;
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(1)} ${(cy + radius * Math.sin(angle)).toFixed(1)}`);
  }
  return "M" + points.join("L") + "Z";
}
const GEAR = svg(200, 200, `
  <path d='${gearPath(12, 88, 72, 100, 100)}'/>
  <circle cx='100' cy='100' r='22'/><circle cx='100' cy='100' r='48' ${HIDDEN} stroke-width='1.3'/>
  <path d='M0 100H200M100 0V200' ${CENTER}/>`);

// A drafting stencil template with cut-out shapes.
const STENCIL = svg(420, 110, `
  <rect x='4' y='4' width='412' height='102' rx='18'/>
  <circle cx='52' cy='55' r='28'/><rect x='104' y='27' width='56' height='56'/>
  <path d='M218 27 248 83H188Z'/>
  <path d='M300 27 325 41V69L300 83 275 69V41Z'/>
  <ellipse cx='372' cy='55' rx='28' ry='18'/>
  <circle cx='372' cy='22' r='5'/><circle cx='352' cy='22' r='4'/><circle cx='334' cy='22' r='3'/>
  <path d='M24 96H396' stroke-dasharray='2 10' stroke-width='1.5'/>`);

// A north arrow.
const NORTH = svg(90, 120, `
  <circle cx='45' cy='70' r='34'/><path d='M45 30 60 88 45 78 30 88Z' fill='white'/>
  <text x='38' y='22' stroke='none' fill='white' font-size='20'>N</text>`);

// A leader: a curved line with an arrowhead and a note, pointing at the
// Pick button.
const LEADER = svg(260, 110, `
  <text x='4' y='22' stroke='none' fill='white' font-size='16' letter-spacing='2'>PICK HERE</text>
  <path d='M4 30H112'/><path d='M112 30C170 30 210 50 236 92'/>
  <path d='M226 90 238 98 240 84Z' fill='white'/>`);

// The same drawing in faint navy ink, for the light Classes screen.
const inInk = (image: string) => image.replace(/white/g, encodeURIComponent("rgba(18,48,90,.38)"));

// Arrowheads for dimension lines.
const ARROW_LEFT = svg(16, 12, `<path d='M0 6 16 0V12Z' fill='white' stroke='none'/>`);
const ARROW_RIGHT = svg(16, 12, `<path d='M16 6 0 0V12Z' fill='white' stroke='none'/>`);

export const BLUEPRINT_CSS = String.raw`
@font-face{font-family:"Architects Daughter";src:url(/fonts/architects-daughter.woff2) format("woff2");font-weight:400;font-display:swap}

${t}{
  --page:#0d4686;
  --bp-blue:#0d4686; --bp-deep:#0a3870; --bp-line:#ffffff; --bp-yellow:#ffe27a; --bp-sky:#b9e0ff;
  --bp-vellum:#f6f3ea; --bp-ink:#12305a; --bp-cobalt:#1f5fae;
  --letter:"Architects Daughter","Instrument Sans",sans-serif;
}

/* ═══════════ THE BLUEPRINT (Pick screen, welcome page) ═══════════ */
${t} .ep-stage{
  --fg:var(--bp-line); --bg:var(--bp-blue); --accent:var(--bp-yellow);
  --line:rgba(255,255,255,.45); --focus:var(--bp-yellow);
  --hi:var(--bp-yellow);
  --mark-done:var(--bp-line); --mark-now:var(--bp-yellow);
  --ghost:rgba(255,255,255,.16);
  --ring:var(--bp-line);
  --coin:transparent; --on-coin:var(--bp-line);
  --stage-bg:
    ${GRID("rgba(255,255,255,.07)", "rgba(255,255,255,.16)")},
    radial-gradient(90% 80% at 45% 40%,#1257a0 0%,#0d4686 55%,#0a3870 100%);
  font-family:var(--letter);
}
/* The drawing border: a heavy line with a thin line just inside it.
   (Replaces Roll Call's film grain.) */
${t} .ep-stage::after{inset:12px;background:none;opacity:1;mix-blend-mode:normal;
  border:3px solid rgba(255,255,255,.8);outline:1px solid rgba(255,255,255,.5);outline-offset:-9px}
/* The drawings on the sheet, all faint so they stay in the background:
   the compass construction behind the name, an isometric cube with hidden
   edges dashed, a stenciled gear, a north arrow, a drafting stencil template,
   and a leader note pointing at the Pick button. Sizes follow the window
   height so they keep their places on any screen. */
${t} .ep-stage::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.34;
  background:
    ${LEADER} right calc(48px + min(250px,36vh) - 30px) bottom calc(14px + min(250px,36vh) - 4px)/min(220px,24vh) auto no-repeat,
    ${NORTH} right 56px top 23vh/min(62px,7vh) auto no-repeat,
    ${GEAR} right calc(56px + min(90px,11vh)) top 20vh/min(150px,17vh) auto no-repeat,
    ${CUBE} left 50% top 22vh/min(190px,22vh) auto no-repeat,
    ${STENCIL} left 45% bottom calc(min(130px,15vh))/min(330px,26vw) auto no-repeat,
    ${COMPASS} left 58% top 52%/min(70vh,52vw) auto no-repeat}
@media (max-width:900px){ ${t} .ep-stage::before{opacity:.18} }

/* The header as a title block: one row of ruled boxes. */
${t} .ep-top{margin:calc(min(24px,3vh) + 6px) 40px 0;padding:0;gap:0;border:2px solid var(--fg)}
${t} .ep-top > *{align-self:stretch;display:flex;align-items:center;padding:8px 18px;border-left:2px solid var(--fg)}
${t} .ep-top > :first-child{border-left:0}
/* The wordmark stays ordinary text, so the space in "Equity Picks" is kept. */
${t} .ep-top > .ep-mark{display:block;align-content:center}
${t} .ep-top .ep-tabs{margin-left:auto;border-radius:0;border-top:0;border-bottom:0;border-right:0;padding:6px 10px;gap:6px}
${t} .ep-tabs button{border-radius:0;font-family:var(--mono);font-weight:500;font-size:17px;letter-spacing:.14em;text-transform:uppercase}
${t} .ep-mark{font-family:var(--letter);font-weight:400;font-size:30px;letter-spacing:.02em;font-variation-settings:normal}
${t} .ep-mark i{font-style:normal;font-weight:400;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}
${t} .ep-mark span{display:none}
${t} .ep-who{font-family:var(--mono);font-size:16px}
${t} .ep-iconbtn{border-radius:0}
${t} .ep-lookbtns{gap:6px}

/* Class line and notes: technical lettering. */
${t} .ep-stage .ep-classline{padding-left:52px}
${t} .ep-stage .ep-classpick select{font-family:var(--letter);font-style:normal;font-weight:400;border-bottom:2px solid var(--bp-line)}
${t} .ep-stage .ep-classpick::after{color:var(--bp-yellow)}
${t} .ep-stage .ep-meta{color:var(--bp-sky)}
${t} .ep-stage .ep-meta::before{content:"NOTE: ";color:var(--bp-yellow)}
${t} .ep-stage .ep-callout{padding-left:52px}

/* "Now calling": a detail callout bubble with a leader line. */
${t} .ep-stage .ep-now{color:var(--bp-yellow)}
${t} .ep-stage .ep-now::before{content:"";width:16px;height:16px;border:2px solid var(--bp-yellow);border-radius:50%;margin-right:-4px}
${t} .ep-stage .ep-now::after{height:2px;width:120px}

/* The name, hand-lettered, with a dimension line underneath (end ticks,
   slashes at each end like an architect's dimension). */
${t} .ep-stage .ep-name{position:relative;align-self:flex-start;font-family:var(--letter);font-weight:400;font-variation-settings:normal;
  letter-spacing:.01em;line-height:1.05;font-size:clamp(50px,min(11.5vw,19vh),190px);text-shadow:none;padding-bottom:.18em}
${t} .ep-stage .ep-name.is-long{font-size:clamp(40px,min(8vw,13vh),130px)}
${t} .ep-stage .ep-name.is-xlong{font-size:clamp(32px,min(5.8vw,9.5vh),96px)}
${t} .ep-stage .ep-name::after{content:"";position:absolute;left:-10px;right:-10px;bottom:0;height:14px;pointer-events:none;
  background:
    ${ARROW_LEFT} left center/16px 12px no-repeat,
    ${ARROW_RIGHT} right center/16px 12px no-repeat,
    linear-gradient(var(--bp-sky),var(--bp-sky)) center/calc(100% - 20px) 2px no-repeat}
/* Extension lines: dashed, running up from the dimension line beside the name. */
${t} .ep-stage .ep-name::before{content:"";position:absolute;left:-10px;right:-10px;top:12%;bottom:-6px;pointer-events:none;
  background:
    repeating-linear-gradient(180deg,var(--bp-sky) 0 6px,transparent 6px 11px) left top/1.5px 100% no-repeat,
    repeating-linear-gradient(180deg,var(--bp-sky) 0 6px,transparent 6px 11px) right top/1.5px 100% no-repeat;opacity:.8}
${t} .ep-stage .ep-name .ep-waiting{font-family:var(--letter);font-style:normal;color:var(--bp-sky)}
${t} .ep-stage .ep-then{margin-top:min(20px,2.2vh)}
${t} .ep-stage .ep-then b{font-family:var(--letter);font-style:normal;color:var(--bp-yellow)}

/* The big number: faint outline lettering, like a sheet number. */
/* No big number here: the sheet's drawings take its place. */
${t} .ep-stage .ep-ghost{display:none}

/* The Pick button: a section-cut marker. A dashed construction circle
   replaces the turning motto, and an arrow points off the right side. */
${t} .ep-stage .ep-coin{right:48px;bottom:14px}
${t} .ep-stage .ep-coin svg{display:none}
${t} .ep-stage .ep-coin::before{content:"";position:absolute;inset:4%;border-radius:50%;border:1.5px dashed rgba(255,255,255,.4);pointer-events:none}
${t} .ep-stage .ep-pick{background:rgba(13,70,134,.6);border:3px solid var(--bp-line);box-shadow:none}
${t} .ep-stage .ep-pick:hover:not(:disabled){background:rgba(255,255,255,.12)}
${t} .ep-stage .ep-pick::after{content:"";position:absolute;right:-30px;top:50%;transform:translateY(-50%);
  border-left:30px solid var(--bp-line);border-top:16px solid transparent;border-bottom:16px solid transparent}
${t} .ep-stage .ep-pick .ep-pick-word{font-family:var(--letter);font-style:normal;font-weight:400;letter-spacing:.02em;
  font-size:calc(var(--coin-size) * .2)}
${t} .ep-stage .ep-pick .ep-pick-key{font-family:var(--mono);border-top:2px solid var(--bp-line);padding:4px 26px 0;letter-spacing:.2em;text-transform:uppercase}

/* The tally: an architectural scale bar. Segments share edges; filled ones
   are white, the current one yellow, and every fifth gets a tick below. */
${t} .ep-stage .ep-count{font-family:var(--mono)}
${t} .ep-stage .ep-count b{font-family:var(--letter);font-weight:400;color:var(--bp-yellow)}
${t} .ep-stage .ep-count.is-right b{color:var(--bp-line)}
${t} .ep-stage .ep-marks{gap:0;align-items:flex-start;height:min(56px,7vh);padding-top:min(6px,.8vh);counter-reset:scale}
${t} .ep-stage .ep-marks i{position:relative;counter-increment:scale;flex-shrink:0;flex-grow:1;height:min(18px,2.4vh);border:2px solid var(--bp-line);border-radius:0;margin-left:-2px;background:transparent}
${t} .ep-stage .ep-marks i:first-child{margin-left:0}
/* Filled segments alternate solid and hatched, like a real scale bar. */
${t} .ep-stage .ep-marks i.is-done{background:var(--bp-line)}
${t} .ep-stage .ep-marks i.is-done:nth-child(even){background:${HATCH("rgba(255,255,255,.95)")},rgba(255,255,255,.18)}
${t} .ep-stage .ep-marks i.is-now{height:min(18px,2.4vh);background:var(--bp-yellow);border-color:var(--bp-line)}
${t} .ep-stage .ep-marks i:nth-child(5n)::after{content:"";position:absolute;right:-2px;top:100%;width:2px;height:8px;background:var(--bp-line)}
/* The numbers under the ticks, like a real scale bar: 0, 5, 10 ... */
${t} .ep-stage .ep-marks i:nth-child(5n)::before{content:counter(scale);position:absolute;right:-1px;top:calc(100% + 8px);transform:translateX(50%);
  font-family:var(--mono);font-size:16px;line-height:1;color:var(--bp-sky)}
/* The last number sits inside the bar's end, so it never touches "to go". */
${t} .ep-stage .ep-marks i:last-child:nth-child(5n)::before{transform:none;right:0}
${t} .ep-stage .ep-marks i:first-child::before{content:"0";position:absolute;left:-2px;top:calc(100% + 8px);transform:translateX(-50%);
  font-family:var(--mono);font-size:16px;line-height:1;color:var(--bp-sky)}
${t} .ep-stage .ep-marks i:first-child::after{content:"";position:absolute;left:-2px;top:100%;width:2px;height:8px;background:var(--bp-line)}
${t} .ep-stage .ep-switch{border-radius:0;font-family:var(--mono)}

/* Welcome page and empty states. */
${t} .ep-stage .ep-welcome h2,${t} .ep-stage .ep-empty h2{font-family:var(--letter);font-weight:400;font-variation-settings:normal;letter-spacing:.01em}
${t} .ep-stage .ep-welcome h2 i,${t} .ep-stage .ep-empty h2 i{font-style:normal;color:var(--bp-yellow)}
${t} .ep-stage .ep-welcome p{font-family:var(--mono);font-size:clamp(17px,2.8vh,21px)}
${t} .ep-stage .ep-welcome,${t} .ep-stage .ep-empty{padding-left:52px}

/* Buttons: square-cornered, ruled. */
${t} .ep-btn{border-radius:0;border-width:2px;font-family:var(--mono);font-weight:500;letter-spacing:.1em;text-transform:uppercase;font-size:17px}
${t} .ep-stage .ep-btn.is-primary{background:var(--bp-line);border-color:var(--bp-line);color:var(--bp-blue)}

/* ═══════════ THE DRAFTING TABLE (Classes screen) ═══════════ */
${t} .ep-paper{
  --fg:var(--bp-ink); --bg:var(--bp-vellum); --accent:var(--bp-cobalt); --line:rgba(18,48,90,.3); --focus:var(--bp-cobalt);
  background:${GRID("rgba(70,150,220,.14)", "rgba(70,150,220,.3)")},var(--bp-vellum);
}
${t} .ep-paper .ep-top{background:var(--bp-vellum)}
${t} .ep-paper .ep-tabs button[aria-current]{background:var(--bp-ink);color:var(--bp-vellum)}
${t} .ep-paper h2.ep-big{font-family:var(--letter);font-weight:400;font-size:clamp(34px,4vw,50px);letter-spacing:.01em}
${t} .ep-paper h2.ep-big i{font-style:normal;color:var(--bp-cobalt);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:8px}

/* Each section is a drawing sheet: an ink border with a thin inner line, and
   a hatched strip behind the heading. */
${t} .ep-paper .ep-panel,${t} .ep-classlist{background:#fffdf7;border:2px solid var(--bp-ink);outline:1px solid rgba(18,48,90,.45);outline-offset:-7px;border-radius:0}
${t} .ep-paper .ep-panel{padding:0 22px 22px}
${t} .ep-paper .ep-panel > h2,${t} .ep-paper .ep-panel > h3{margin:0 -22px 6px;padding:8px 22px;border-bottom:2px solid var(--bp-ink);
  font-family:var(--letter);font-weight:400;font-size:28px;letter-spacing:.01em;
  background:linear-gradient(90deg,#fffdf7 0 60%,transparent 85%),${HATCH("rgba(18,48,90,.22)")}}
/* Sheet numbers in each heading's corner: A-1, A-2, ... */
${t} .ep-paper .ep-stack{counter-reset:sheet}
${t} .ep-paper .ep-panel{counter-increment:sheet;position:relative}
${t} .ep-paper .ep-panel > h2::after,${t} .ep-paper .ep-panel > h3::after{content:"SHEET A-" counter(sheet);float:right;margin-top:6px;
  font-family:var(--mono);font-size:16px;letter-spacing:.12em;padding:2px 8px;border:1.5px solid var(--bp-ink);background:#fffdf7}
/* Stencil shapes and a gear drawn in the margin under the class list. */
${t} .ep-paper .ep-ledger > nav{background:
    ${inInk(GEAR)} left 20px bottom 0/150px auto no-repeat,
    ${inInk(STENCIL)} left 0 bottom 170px/100% auto no-repeat;
  padding-bottom:300px}
${t} .ep-classlist{padding:10px}
${t} .ep-classlist b{font-family:var(--letter);font-weight:400;font-size:25px}
${t} .ep-classlist span{font-family:var(--mono);font-size:16px}
${t} .ep-classlist button{border-radius:0}
${t} .ep-classlist button[aria-current]{background:var(--bp-cobalt);color:#fff}
${t} .ep-classlist button[aria-current] span{color:#fff}
${t} .ep-addclass{border-radius:0;border-color:var(--bp-ink);font-family:var(--mono);letter-spacing:.1em;text-transform:uppercase;background:#fffdf7}
${t} .ep-addclass[aria-current]{background:var(--bp-ink);color:var(--bp-vellum)}
${t} .ep-paper .ep-field > label{font-family:var(--mono)}
${t} .ep-paper .ep-input{border-radius:0;border-width:2px;border-color:var(--bp-ink)}
${t} .ep-paper .ep-input.is-title{font-family:var(--letter);font-style:normal;font-size:34px}
/* The names box: grid paper instead of lined paper. */
${t} .ep-paper .ep-lined{font-family:var(--letter);font-size:23px;border-radius:0;padding-left:18px;box-shadow:0 0 0 2px var(--bp-ink);
  background:${GRID("rgba(70,150,220,.16)", "rgba(70,150,220,.32)", 20, 40)},#fff;background-attachment:local}
${t} .ep-paper .ep-students .ep-student-name,${t} .ep-paper .ep-students .ep-input{font-family:var(--letter);font-size:23px}
${t} .ep-paper .ep-btn{background:#fffdf7}
${t} .ep-paper .ep-btn.is-primary{background:var(--bp-ink);border-color:var(--bp-ink);color:#fff}
${t} .ep-paper .ep-btn.is-danger{border-color:#a31f2b;color:#a31f2b}
${t} .ep-paper .ep-btn.is-danger.is-solid{background:#a31f2b;color:#fff}
${t} .ep-paper .ep-csv{border-radius:0}
${t} .ep-msg{border-radius:0;font-family:var(--mono);font-size:17px}

/* The Look menu. */
${t} .ep-lookpanel{border-radius:0;outline:1px solid var(--line);outline-offset:-7px}
${t} .ep-choice span{border-radius:0;font-family:var(--mono);font-size:16px;font-weight:500}
`;
