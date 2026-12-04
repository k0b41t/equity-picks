// client/themes/roll-call.ts — the "ELMO" look (first called "Roll Call", so
// its id and file name are still roll-call): the app's base stylesheet.
//
// Everything visual lives here as plain CSS, so the colors, fonts and screens
// can be changed without touching the app's logic. client/index.tsx adds this
// stylesheet to every page. ELMO is the default theme; every other theme
// (see client/themes/index.ts) is a short file that only changes the named
// color slots (--hi, --coin, --mark-done, ...) and anything else it wants,
// on top of this one.
//
// THE FOUR COLORS (El Modena's brand colors — nothing else is used):
//   --night  #4b0d13  dark maroon   the Pick "stage" background, text on paper
//   --ember  #ac1f2c  maroon        glows, outlines, the "danger" color
//   --gold   #fdb22d  gold          action and progress (Pick button, tally)
//   --cream  #feeac7  light gold    text on the stage, the Classes "paper"
// Contrast (checked): cream on night 13.8:1, gold on night 8.2:1,
// night on cream 13.8:1, night on gold 8.2:1, ember on cream 5.4:1.
// Gold is never used for text on cream or white (too faint).
//
// THE TWO MOODS:
//   .ep-stage  dark, for the projector (Pick screen and the welcome page)
//   .ep-paper  light, for prep work (Classes screen)
// Shared pieces (header, buttons, focus outlines) read the --fg / --accent /
// --line / --focus variables, which each mood sets differently.
//
// THE FONTS live in the fonts/ folder (SIL Open Font License, see the
// LICENSE files there):
//   Fraunces        — names and headings (a soft, chunky serif)
//   Instrument Sans — ordinary text
//   JetBrains Mono  — small uppercase labels
//
// SIZES: nothing smaller than 16px (12pt), per SPEC.md.

export const BASE_CSS = String.raw`
/* ── Fonts ─────────────────────────────────────────────────────────── */
@font-face{font-family:"Fraunces";src:url(/fonts/fraunces.woff2) format("woff2");font-weight:100 900;font-style:normal;font-display:swap}
@font-face{font-family:"Fraunces";src:url(/fonts/fraunces-italic.woff2) format("woff2");font-weight:100 900;font-style:italic;font-display:swap}
@font-face{font-family:"Instrument Sans";src:url(/fonts/instrument-sans-400.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Instrument Sans";src:url(/fonts/instrument-sans-600.woff2) format("woff2");font-weight:600 700;font-display:swap}
@font-face{font-family:"JetBrains Mono";src:url(/fonts/jetbrains-mono-500.woff2) format("woff2");font-weight:400 700;font-display:swap}

/* ── Colors and font names ─────────────────────────────────────────── */
:root{
  --night:#4b0d13; --ember:#ac1f2c; --gold:#fdb22d; --cream:#feeac7;
  --serif:"Fraunces",Georgia,serif;
  --sans:"Instrument Sans",system-ui,sans-serif;
  --mono:"JetBrains Mono",ui-monospace,monospace;
}
html,body{margin:0;background:var(--page,var(--night))}
.ep-screen{min-height:100dvh;display:flex;flex-direction:column;font-family:var(--sans);font-size:20px;line-height:1.4;color:var(--fg)}
/* Resets use :where() so they never outrank the styles below. */
:where(.ep-screen) *{box-sizing:border-box}
:where(.ep-screen) :where(h1,h2,h3,p,ul){margin:0}
:where(.ep-screen) :where(button,input,select,textarea){font:inherit;color:inherit}
:where(.ep-screen) :focus-visible{outline:4px solid var(--focus);outline-offset:4px}

/* The dark stage: two soft maroon glows and a little film grain. */
.ep-stage{
  --fg:var(--cream); --bg:var(--night); --accent:var(--gold); --line:rgba(254,234,199,.4); --focus:var(--gold);
  /* Named color slots for the stage. Other themes (client/themes/) change
     these instead of rewriting the rules below. */
  --hi:var(--gold);             /* highlight text: "Now calling", counts, italics */
  --mark-done:var(--gold);      /* tally mark: had a turn */
  --mark-now:var(--cream);      /* tally mark: the student showing now */
  --ghost:rgba(172,31,44,.9);   /* outline of the big number behind the name */
  --ring:var(--cream);          /* the turning words around the Pick coin */
  --coin:var(--gold);           /* the Pick coin */
  --on-coin:var(--night);       /* text on the coin */
  --stage-bg:
    radial-gradient(120% 90% at 85% 110%,rgba(172,31,44,.85) 0%,rgba(172,31,44,0) 55%),
    radial-gradient(70% 60% at 0% 0%,rgba(172,31,44,.35) 0%,rgba(172,31,44,0) 60%),
    var(--night);
  position:relative;isolation:isolate;
  background:var(--stage-bg);
}
.ep-stage::after{content:"";position:absolute;inset:0;z-index:-1;opacity:.13;mix-blend-mode:overlay;pointer-events:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}

/* The stage (Pick screen and welcome page) is exactly one window tall and
   never scrolls: everything on it scales with the window's height too. */
.ep-stage{height:100dvh;min-height:0;overflow:hidden}

/* The light paper. */
.ep-paper{--fg:var(--night); --bg:var(--cream); --accent:var(--ember); --line:rgba(75,13,19,.3); --focus:var(--night); background:var(--cream)}

/* A plain "loading…" line. */
.ep-quiet{padding:40px 48px;font-family:var(--mono);font-size:18px;letter-spacing:.1em}

/* ── Header: wordmark, screen tabs, who's signed in ───────────────── */
.ep-top{display:flex;align-items:center;flex-wrap:wrap;gap:16px 28px;padding:min(24px,3vh) 48px 0}
.ep-mark{font-family:var(--serif);font-size:34px;font-weight:400;letter-spacing:-.01em;white-space:nowrap;
  font-variation-settings:"SOFT" 100,"WONK" 1}
.ep-mark i{font-weight:800;color:var(--accent)}
.ep-mark span{font-size:22px;color:var(--accent);vertical-align:super;margin-left:2px}
.ep-tabs{display:flex;gap:4px;padding:4px;border:2px solid var(--line);border-radius:999px;margin-left:auto}
.ep-tabs button{border:0;background:none;cursor:pointer;padding:8px 22px;border-radius:999px;font-weight:600;font-size:19px}
.ep-tabs button[aria-current]{background:var(--fg);color:var(--bg)}
.ep-who{display:flex;align-items:center;gap:16px;font-family:var(--mono);font-size:16px}
.ep-linkbtn{background:none;border:0;border-bottom:2px solid var(--accent);padding:2px 0;cursor:pointer;font-family:var(--mono);font-size:16px}

/* ── Small uppercase labels (used everywhere) ──────────────────────── */
.ep-label{font-family:var(--mono);font-size:16px;letter-spacing:.2em;text-transform:uppercase}

/* ── PICK SCREEN ───────────────────────────────────────────────────── */
/* The class chooser: a big italic line with an arrow. */
.ep-classline{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px 28px;padding:min(28px,3vh) 48px 0}
.ep-classpick{position:relative;display:inline-block}
.ep-classpick select{appearance:none;background:none;border:0;border-bottom:3px solid var(--hi);border-radius:0;
  padding:0 46px 4px 0;font-family:var(--serif);font-style:italic;font-weight:500;font-size:clamp(26px,5.5vh,40px);cursor:pointer;max-width:80vw}
.ep-classpick select option{color:var(--night);background:var(--cream);font-family:var(--sans);font-style:normal;font-size:20px}
.ep-classpick::after{content:"↓";position:absolute;right:6px;bottom:10px;color:var(--hi);font-size:26px;pointer-events:none}
.ep-meta{font-family:var(--mono);font-size:16px;letter-spacing:.12em;text-transform:uppercase}

/* The middle: "Now calling", the huge name, "then …", and the Pick coin. */
.ep-callout{position:relative;flex:1;display:flex;flex-direction:column;justify-content:center;padding:min(16px,2vh) 48px;min-height:0}
/* The "reels" name reveal (RevealName.tsx), used when a theme sets
   --ep-reveal: reels. Each letter sits in a window one cell tall; while
   spinning, its strip slides down from the last random letter to the real one,
   overshoots a touch and settles. A theme styles the windows. */
.ep-reels{display:inline}
/* A word's reels stay together, unless the word alone is wider than the
   space: then it wraps inside itself rather than spilling out. */
.ep-reel-word{display:inline-flex;flex-wrap:wrap;max-width:100%;gap:.05em;vertical-align:bottom}
.ep-reel,.ep-reel-still{display:inline-block;height:1.15em;line-height:1.15em}
.ep-reel{overflow:hidden;text-align:center}
.ep-reel-strip{position:relative;display:block}
.ep-reel-strip > span{display:block;height:1.15em}
.ep-reel-strip > span + span{position:absolute;left:0;right:0;text-align:center}
.ep-reel-strip.is-spinning{animation:ep-reel var(--stop) cubic-bezier(.25,.65,.35,1) both}
@keyframes ep-reel{from{transform:translateY(calc(var(--cells) * -1.15em))}86%{transform:translateY(.12em)}to{transform:translateY(0)}}
/* The burst layer (one per pick, see Picker.tsx). Hidden by default; a theme
   that wants an effect on each pick shows and animates it. It always sits
   behind the content and never takes clicks; "reduce motion" hides it. */
.ep-burst{display:none;position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.ep-burst > i{position:absolute;display:block}
@media (prefers-reduced-motion:reduce){.ep-burst{display:none!important}}
.ep-ghost{position:absolute;right:28px;top:50%;transform:translateY(-54%);z-index:-1;pointer-events:none;user-select:none;
  font-family:var(--serif);font-weight:900;font-size:min(46vh,520px);line-height:.8;letter-spacing:-.05em;
  color:transparent;-webkit-text-stroke:2px var(--ghost)}
.ep-now{color:var(--hi);letter-spacing:.3em;display:flex;align-items:center;gap:16px}
.ep-now::after{content:"";height:2px;width:90px;background:var(--hi)}
.ep-name{font-family:var(--serif);font-weight:800;font-variation-settings:"SOFT" 100,"opsz" 144;letter-spacing:-.035em;
  line-height:.95;margin-top:14px;max-width:calc(100% - 270px);overflow-wrap:anywhere;text-shadow:0 .04em 0 rgba(0,0,0,.25);
  font-size:clamp(56px,min(13vw,22vh),220px)}
.ep-name.is-long{font-size:clamp(44px,min(9vw,14vh),150px)}
.ep-name.is-xlong{font-size:clamp(36px,min(6.5vw,10vh),110px)}
.ep-name .ep-waiting{font-style:italic;font-weight:400;font-size:clamp(36px,min(6vw,9vh),88px);letter-spacing:-.01em}
.ep-then{margin-top:min(24px,2.5vh);display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 18px}
.ep-then b{font-family:var(--serif);font-style:italic;font-weight:400;font-size:clamp(24px,5vh,38px);overflow-wrap:anywhere}

/* The Pick button: a gold coin ringed by a slowly turning motto. */
/* --coin-size shrinks on short screens so nothing ever needs scrolling. */
.ep-coin{--coin-size:min(250px,36vh,40vw);position:absolute;right:56px;bottom:12px;width:var(--coin-size);height:var(--coin-size);display:grid;place-items:center}
.ep-coin svg{position:absolute;inset:0;animation:ep-spin 28s linear infinite}
.ep-coin text{font-family:var(--mono);font-size:15px;letter-spacing:.24em;fill:var(--ring)}
.ep-pick{position:relative;width:calc(var(--coin-size) * .69);height:calc(var(--coin-size) * .69);border-radius:50%;border:0;cursor:pointer;background:var(--coin);color:var(--on-coin);
  display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .12s;
  box-shadow:inset 0 -8px 0 rgba(75,13,19,.28),0 0 0 6px var(--bg),0 0 0 8px var(--coin),0 18px 50px rgba(0,0,0,.45)}
.ep-pick:hover:not(:disabled){transform:scale(1.04)}
.ep-pick:active:not(:disabled){transform:scale(.96)}
.ep-pick:disabled{cursor:wait}
.ep-pick .ep-pick-word{font-family:var(--serif);font-style:italic;font-weight:900;font-size:calc(var(--coin-size) * .22);line-height:1;letter-spacing:-.02em}
.ep-pick .ep-pick-key{font-family:var(--mono);font-size:16px;letter-spacing:.2em;margin-top:6px;border-top:2px solid var(--on-coin);padding-top:4px}
.ep-pick:focus-visible{outline-offset:12px}
@keyframes ep-spin{to{transform:rotate(360deg)}}

/* The tally along the bottom: one mark per student. */
.ep-tally{display:grid;grid-template-columns:auto 1fr auto;align-items:end;gap:min(14px,1.5vh) 22px;padding:min(16px,2vh) 48px min(28px,3vh)}
.ep-count{font-family:var(--mono);font-size:16px;letter-spacing:.14em;text-transform:uppercase;line-height:1.3}
.ep-count b{display:block;font-family:var(--serif);font-weight:800;font-size:clamp(28px,6vh,44px);letter-spacing:-.02em;color:var(--hi)}
.ep-count.is-right{text-align:right}
.ep-count.is-right b{color:var(--fg)}
.ep-marks{display:flex;align-items:flex-end;gap:min(6px,.45vw);height:min(64px,8vh)}
.ep-marks i{flex:1;height:70%;border-radius:3px;border:2px solid var(--line);transition:height .4s cubic-bezier(.2,.9,.3,1.4),background-color .3s}
.ep-marks i.is-done{background:var(--mark-done);border-color:var(--mark-done)}
.ep-marks i.is-now{height:100%;background:var(--mark-now);border-color:var(--mark-now)}
.ep-tally-foot{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px}
.ep-switch{background:none;border:2px solid var(--line);border-radius:999px;padding:6px 16px;cursor:pointer;
  font-family:var(--mono);font-size:16px;letter-spacing:.1em;text-transform:uppercase}
.ep-switch b{color:var(--hi);font-weight:500}

/* Messages on the stage (no classes yet, errors). */
.ep-empty{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:min(24px,3vh);padding:min(40px,4vh) 48px}
.ep-empty h2{font-family:var(--serif);font-weight:800;font-size:clamp(48px,7vw,96px);letter-spacing:-.03em;line-height:1}
.ep-empty h2 i{font-weight:400;color:var(--hi)}

/* ── WELCOME (signed out) ──────────────────────────────────────────── */
.ep-welcome{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:min(26px,2.6vh);padding:min(32px,3vh) 48px min(56px,5vh);max-width:1100px}
.ep-welcome h2{font-family:var(--serif);font-weight:800;font-variation-settings:"SOFT" 100,"opsz" 144;
  font-size:clamp(44px,min(9vw,13vh),140px);letter-spacing:-.035em;line-height:.95;text-wrap:balance}
.ep-welcome h2 i{font-weight:400;color:var(--hi)}
.ep-welcome p{font-size:clamp(18px,3.2vh,24px);max-width:36ch}
.ep-welcome p.ep-label{font-size:16px;max-width:none}
.ep-welcome .ep-marks{max-width:520px;height:min(48px,6vh)}

/* ── CLASSES SCREEN (paper) ────────────────────────────────────────── */
.ep-ledger{display:grid;grid-template-columns:minmax(260px,380px) 1fr;gap:40px 48px;padding:32px 48px 56px;align-items:start}
.ep-ledger h2.ep-big{font-family:var(--serif);font-weight:800;font-size:56px;letter-spacing:-.03em;line-height:1;margin-bottom:20px}
.ep-ledger h2.ep-big i{font-weight:400;color:var(--ember)}
.ep-classlist{list-style:none;padding:0;border-top:3px solid var(--night)}
.ep-classlist button{width:100%;display:flex;justify-content:space-between;align-items:baseline;gap:12px;text-align:left;
  background:none;border:0;border-bottom:1.5px solid var(--line);padding:16px 10px;cursor:pointer;border-radius:0}
.ep-classlist b{font-family:var(--serif);font-weight:600;font-size:26px;overflow-wrap:anywhere}
.ep-classlist span{font-family:var(--mono);font-size:16px;white-space:nowrap}
.ep-classlist button[aria-current]{background:var(--night);color:var(--cream);border-radius:8px;border-bottom-color:transparent}
.ep-classlist button[aria-current] span{color:var(--gold)}
.ep-addclass{margin-top:16px;width:100%;background:none;border:2.5px dashed var(--night);border-radius:10px;padding:14px;font-weight:600;cursor:pointer}
.ep-addclass[aria-current]{border-style:solid;background:var(--night);color:var(--cream)}
.ep-stack{display:flex;flex-direction:column;gap:28px;min-width:0}

/* A section on paper: a heavy rule and a serif heading. */
.ep-panel{display:flex;flex-direction:column;gap:16px;border-top:3px solid var(--night);padding-top:14px}
.ep-panel > h2,.ep-panel > h3{font-family:var(--serif);font-weight:700;font-size:32px;letter-spacing:-.02em}

/* Form fields. */
.ep-field{display:flex;flex-direction:column;gap:6px}
.ep-field > label{font-family:var(--mono);font-size:16px;letter-spacing:.18em;text-transform:uppercase}
.ep-hint{font-size:18px}
.ep-input{width:100%;background:#fff;border:2.5px solid var(--night);border-radius:10px;padding:10px 14px;font-size:22px}
.ep-input.is-title{background:none;border:0;border-bottom:3px solid var(--night);border-radius:0;padding:2px 0 6px;
  font-family:var(--serif);font-style:italic;font-size:36px}
select.ep-input{cursor:pointer}
/* Name boxes look like a sheet of lined notebook paper. */
.ep-lined{width:100%;min-height:240px;resize:vertical;border:0;border-radius:10px;padding:0 18px 0 56px;font-size:22px;line-height:40px;
  background:linear-gradient(90deg,transparent 40px,var(--ember) 40px,var(--ember) 42px,transparent 42px),
    repeating-linear-gradient(#fff 0 39px,rgba(75,13,19,.22) 39px 40px);
  background-color:#fff;background-attachment:local;box-shadow:0 0 0 2.5px var(--night)}

/* Buttons: pill-shaped. primary = solid dark, secondary = outline, danger = maroon. */
.ep-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;padding:11px 24px;font-weight:600;font-size:19px;
  cursor:pointer;border:2.5px solid var(--fg);background:none;color:var(--fg)}
.ep-btn.is-primary{background:var(--fg);color:var(--bg)}
.ep-stage .ep-btn.is-primary{background:var(--coin);border-color:var(--coin);color:var(--on-coin)}
.ep-btn.is-danger{border-color:var(--ember);color:var(--ember)}
.ep-btn.is-danger.is-solid{background:var(--ember);color:#fff}
.ep-btn.is-big{font-size:24px;padding:16px 34px}
.ep-btn:disabled{opacity:.5;cursor:not-allowed}

/* One student in the list: their name, then Save / Remove. */
.ep-students{list-style:none;padding:0;display:flex;flex-direction:column}
.ep-students li{display:flex;flex-direction:column;gap:8px;padding:8px 0;border-bottom:1.5px solid var(--line)}
.ep-students form,.ep-student{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.ep-student-name{flex:1;min-width:12rem;font-family:var(--serif);font-size:24px;padding:6px 0;overflow-wrap:anywhere}
/* While editing: the name becomes a white box with a heavy outline. */
.ep-students li.is-editing{background:rgba(255,255,255,.5);margin:0 -12px;padding:10px 12px;border-radius:10px}
.ep-students .ep-input{flex:1;min-width:12rem;font-family:var(--serif);font-size:24px;padding:6px 12px}

/* The CSV area. */
.ep-csv{display:flex;flex-direction:column;gap:12px;border:2.5px dashed var(--line);border-radius:12px;padding:16px}

/* Messages. A word ("Problem:", "Done:", "Note:") says what kind, not just color. */
.ep-msg{border-left:8px solid var(--accent);background:rgba(255,255,255,.55);border-radius:8px;padding:12px 16px;font-size:19px}
.ep-msg.is-error{border-left-color:var(--ember)}
.ep-stage .ep-msg{background:rgba(127,127,127,.1)}
.ep-stage .ep-msg.is-error{border-left-color:var(--hi)}

/* Hidden from sight, still read by screen readers. */
.ep-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}

/* ── Smaller screens and "reduce motion" ───────────────────────────── */
@media (max-width:900px){
  .ep-top,.ep-classline,.ep-callout,.ep-tally,.ep-ledger,.ep-empty,.ep-welcome{padding-left:22px;padding-right:22px}
  .ep-tabs{margin-left:0}
  .ep-ghost{display:none}
  .ep-coin{--coin-size:min(190px,30vh,34vw);right:16px}
  .ep-ledger{grid-template-columns:1fr}
}
@media (prefers-reduced-motion:reduce){
  .ep-coin svg{animation:none}
  .ep-marks i,.ep-pick{transition:none}
}
`;

// A tiny gold-coin icon for the browser tab (an asterisk on gold).
export const FAVICON_SVG =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#fdb22d" stroke="#4b0d13" stroke-width="4"/><text x="32" y="50" text-anchor="middle" font-family="Georgia,serif" font-size="50" font-weight="700" fill="#4b0d13">*</text></svg>`,
  );
