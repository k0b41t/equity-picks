// client/themes/chalkboard.ts — "Chalkboard": a classroom slate on the Pick
// screen and a cork bulletin board on the Classes screen.
//
// THE PICK STAGE (the board): slate green with faint eraser smudges, framed in
// wood, with a chalk tray along the bottom (an eraser and two sticks of
// chalk). The name is written in chalk, grainy like the real thing. The tally
// is counted the way a teacher would on a board: four strokes, then a slash
// through every fifth. The big number behind the name is a half-erased smudge,
// and the Pick button is a hand-drawn chalk circle.
// THE CLASSES PAPER (the bulletin board): cork, with every section pinned up
// as an index card (a red pushpin, a red top rule, faint blue lines).
//
// FONTS (SIL Open Font License, files and licenses in fonts/):
//   Kalam                — names, labels, buttons (neat handwriting)
//   Fredericka the Great — the wordmark and big headings (chalk-art letters)
// A browser only downloads these while the Chalkboard theme is in use.
//
// COLORS (contrast checked):
//   slate #2e3b33 · chalk white #f4f1e8 (11:1) · chalk yellow #f7e27e (9.6:1)
//   chalk pink #f6b3c3 (7.6:1) · chalk blue #a9d8f2 (8.5:1)
//   cork #c08d58 with dark ink #2a1a0e (5.6:1) · index card #fffdf6 with
//   ink (17:1) · red marker #b3261e on card (6.4:1)
import { themeScope } from "./scope";

const t = themeScope("chalkboard");

// Chalk grain: a speckled mask, so letters look like dry chalk on a board.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.65' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 -3 2.9'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

export const CHALKBOARD_CSS = String.raw`
@font-face{font-family:"Kalam";src:url(/fonts/kalam-400.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Kalam";src:url(/fonts/kalam-700.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"Fredericka the Great";src:url(/fonts/fredericka-the-great.woff2) format("woff2");font-weight:400;font-display:swap}

${t}{
  --page:#2e3b33;
  --cb-slate:#2e3b33; --cb-chalk:#f4f1e8; --cb-yellow:#f7e27e; --cb-pink:#f6b3c3; --cb-blue:#a9d8f2;
  --cb-ink:#2a1a0e; --cb-card:#fffdf6; --cb-red:#b3261e;
  --hand:"Kalam","Instrument Sans",sans-serif; --chalkart:"Fredericka the Great","Kalam",serif;
  --cb-frame:min(16px,2vh); --cb-tray:min(34px,4.4vh);
}

/* ═══════════ THE BOARD (Pick screen, welcome page) ═══════════ */
${t} .ep-stage{
  --fg:var(--cb-chalk); --bg:var(--cb-slate); --accent:var(--cb-yellow);
  --line:rgba(244,241,232,.38); --focus:var(--cb-yellow);
  --hi:var(--cb-yellow);
  --mark-done:var(--cb-chalk); --mark-now:var(--cb-yellow);
  --ring:var(--cb-yellow);
  --coin:transparent; --on-coin:var(--cb-chalk);
  --stage-bg:
    radial-gradient(40% 30% at 20% 30%,rgba(244,241,232,.06),transparent 70%),     /* eraser smudges */
    radial-gradient(35% 25% at 75% 60%,rgba(244,241,232,.05),transparent 70%),
    radial-gradient(60% 20% at 50% 85%,rgba(244,241,232,.045),transparent 70%),
    linear-gradient(160deg,#34443a 0%,#2e3b33 50%,#28342d 100%);
  box-sizing:border-box;
  /* The wooden frame, drawn inside the edges of the window. */
  box-shadow:
    inset 0 0 0 var(--cb-frame) #8b5a2b,
    inset 0 0 0 calc(var(--cb-frame) + 3px) #5c3816,
    inset 0 0 30px calc(var(--cb-frame) + 6px) rgba(0,0,0,.35);
}
/* Chalk dust: a fine speckle over the whole board (replaces Roll Call's grain). */
${t} .ep-stage::after{opacity:.08;mix-blend-mode:screen}
/* The chalk tray along the bottom, with a felt eraser and two sticks of chalk. */
${t} .ep-stage::before{content:"";position:absolute;z-index:0;pointer-events:none;left:0;right:0;bottom:0;height:var(--cb-tray);
  background:
    radial-gradient(closest-side,#fffdf3 0 92%,transparent 100%) right 24% top 30%/min(86px,8vw) 30% no-repeat,     /* white chalk */
    radial-gradient(closest-side,#f9e88f 0 92%,transparent 100%) right calc(24% + min(104px,10vw)) top 33%/min(58px,5.5vw) 28% no-repeat, /* yellow chalk */
    radial-gradient(closest-side,#f8c1cf 0 92%,transparent 100%) 18% 34%/min(50px,5vw) 26% no-repeat,                   /* a pink stub */
    linear-gradient(180deg,#3d3d3d 0 46%,#575757 46% 52%,#e2d6bf 52% 100%) right 6% top 0/min(150px,13vw) 82% no-repeat, /* eraser: felt + wood back */
    linear-gradient(180deg,#a36a35 0%,#7d4e22 60%,#5c3816 100%);
  box-shadow:0 -3px 6px rgba(0,0,0,.35)}

/* Room inside the frame and above the tray. */
${t} .ep-stage .ep-top{padding-top:calc(min(24px,3vh) + var(--cb-frame))}
${t} .ep-stage .ep-tally{padding-bottom:calc(min(12px,1.5vh) + var(--cb-tray))}
${t} .ep-stage .ep-welcome{padding-bottom:calc(min(40px,4vh) + var(--cb-tray))}

/* Header: chalk-art wordmark; tabs drawn in chalk. */
${t} .ep-stage .ep-mark{font-family:var(--chalkart);font-weight:400;font-size:36px;font-variation-settings:normal;letter-spacing:.01em}
${t} .ep-mark i{font-style:normal;font-weight:400}
${t} .ep-mark span{display:none}
${t} .ep-tabs button{font-family:var(--hand);font-weight:700;font-size:21px}
${t} .ep-stage .ep-tabs{border-style:dashed}
${t} .ep-who,${t} .ep-linkbtn{font-family:var(--hand);font-size:19px}

/* The class line, underlined in yellow chalk. */
${t} .ep-stage .ep-classpick select{font-family:var(--hand);font-style:normal;font-weight:700;border-bottom-style:dashed}
${t} .ep-label,${t} .ep-meta{font-family:var(--hand);font-weight:700;letter-spacing:.08em}
${t} .ep-stage .ep-meta{color:var(--cb-blue)}
${t} .ep-stage .ep-now::after{height:3px;border-radius:2px}

/* The name, written in chalk: grainy white with a soft dusty edge. */
${t} .ep-stage .ep-name{font-family:var(--hand);font-weight:700;font-variation-settings:normal;letter-spacing:0;line-height:1.05;
  font-size:clamp(52px,min(12vw,20vh),200px);
  color:var(--cb-chalk);text-shadow:0 0 2px rgba(244,241,232,.55),0 0 14px rgba(244,241,232,.12);
  -webkit-mask-image:${GRAIN};mask-image:${GRAIN}}
${t} .ep-stage .ep-name.is-long{font-size:clamp(44px,min(8.5vw,13vh),140px)}
${t} .ep-stage .ep-name.is-xlong{font-size:clamp(34px,min(6vw,9.5vh),100px)}
${t} .ep-stage .ep-name .ep-waiting{font-family:var(--hand);font-style:normal;font-weight:400;color:var(--cb-blue)}
${t} .ep-stage .ep-then b{font-family:var(--hand);font-style:normal;font-weight:700;color:var(--cb-pink);
  -webkit-mask-image:${GRAIN};mask-image:${GRAIN}}

/* The big number: a half-erased smudge behind the name. */
${t} .ep-stage .ep-ghost{font-family:var(--hand);font-weight:700;color:rgba(244,241,232,.07);-webkit-text-stroke:0;filter:blur(2px)}

/* The Pick button: a hand-drawn chalk circle (a little lopsided on purpose). */
${t} .ep-stage .ep-coin text{font-family:var(--hand);font-weight:700;font-size:17px;letter-spacing:.16em}
${t} .ep-stage .ep-pick{background:rgba(244,241,232,.04);border:4px solid var(--cb-chalk);
  border-radius:47% 53% 44% 56% / 55% 44% 56% 45%;
  box-shadow:0 0 0 3px transparent,0 0 0 6px rgba(244,241,232,.22),0 0 18px rgba(244,241,232,.12);
  -webkit-mask-image:${GRAIN};mask-image:${GRAIN}}
${t} .ep-stage .ep-pick:hover:not(:disabled){background:rgba(244,241,232,.1)}
${t} .ep-stage .ep-pick .ep-pick-word{font-family:var(--hand);font-style:normal;font-weight:700;font-size:calc(var(--coin-size) * .23)}
${t} .ep-stage .ep-pick .ep-pick-key{font-family:var(--hand);font-weight:400;border-top:2px dashed var(--cb-chalk)}

/* The tally, the way it's counted on a board: four strokes, then a slash
   through each group of five. Strokes not yet earned are faint "ghost" chalk. */
${t} .ep-stage .ep-count{font-family:var(--hand);font-weight:700;white-space:nowrap}
${t} .ep-stage .ep-count b{font-family:var(--hand);font-weight:700}
${t} .ep-stage .ep-marks{--g:clamp(2px,.38vw,9px);gap:var(--g);justify-content:flex-start;align-items:center}
${t} .ep-stage .ep-marks i{position:relative;flex:1 1 0;min-width:2px;max-width:6px;height:80%;border:0;border-radius:3px;
  background:rgba(244,241,232,.13);transition:background-color .3s}
${t} .ep-stage .ep-marks i.is-done{background:var(--cb-chalk);box-shadow:0 0 4px rgba(244,241,232,.4)}
${t} .ep-stage .ep-marks i.is-now{height:80%;background:var(--cb-yellow);box-shadow:0 0 8px rgba(247,226,126,.6)}
/* Every fifth stroke is the slash: its own bar is hidden, and a line is drawn
   back across the four strokes before it. */
${t} .ep-stage .ep-marks i:nth-child(5n){background:transparent !important;box-shadow:none !important;margin-right:calc(var(--g) * 2.5)}
${t} .ep-stage .ep-marks i:nth-child(5n)::before{content:"";position:absolute;top:44%;height:4px;border-radius:2px;
  left:calc(-400% - 4 * var(--g) - 4px);width:calc(500% + 4 * var(--g) + 8px);transform:rotate(-22deg);
  background:rgba(244,241,232,.13)}
${t} .ep-stage .ep-marks i.is-done:nth-child(5n)::before{background:var(--cb-chalk)}
${t} .ep-stage .ep-marks i.is-now:nth-child(5n)::before{background:var(--cb-yellow)}
${t} .ep-stage .ep-marks{-webkit-mask-image:${GRAIN};mask-image:${GRAIN}}
${t} .ep-stage .ep-switch{font-family:var(--hand);font-weight:700;border-style:dashed}

/* Welcome page and empty states: written on the board. */
${t} .ep-stage .ep-welcome h2,${t} .ep-stage .ep-empty h2{font-family:var(--hand);font-weight:700;font-variation-settings:normal;letter-spacing:0;
  -webkit-mask-image:${GRAIN};mask-image:${GRAIN}}
${t} .ep-stage .ep-welcome h2 i,${t} .ep-stage .ep-empty h2 i{font-style:normal;font-weight:700;color:var(--cb-yellow)}
${t} .ep-stage .ep-welcome p{font-family:var(--hand)}
${t} .ep-stage .ep-btn{font-family:var(--hand);font-weight:700}
${t} .ep-stage .ep-btn.is-primary{background:var(--cb-chalk);border-color:var(--cb-chalk);color:var(--cb-slate)}

/* ═══════════ THE BULLETIN BOARD (Classes screen) ═══════════ */
${t} .ep-paper{
  --fg:var(--cb-ink); --bg:var(--cb-card); --accent:var(--cb-red); --line:rgba(42,26,14,.3); --focus:var(--cb-ink);
  background:
    radial-gradient(rgba(90,55,25,.38) 1px,transparent 1.6px) 0 0/9px 9px,
    radial-gradient(rgba(255,236,205,.28) 1px,transparent 1.6px) 4px 5px/13px 13px,
    radial-gradient(rgba(70,40,15,.25) 1.5px,transparent 2px) 2px 7px/17px 17px,
    #c08d58;
  box-shadow:inset 0 0 0 min(14px,1.8vh) #8b5a2b,inset 0 0 0 calc(min(14px,1.8vh) + 3px) #5c3816;
}
${t} .ep-paper .ep-top{padding-top:calc(min(24px,3vh) + min(14px,1.8vh))}
/* The wordmark on a paper label, so it reads clearly on the cork. */
${t} .ep-paper .ep-mark{font-family:var(--chalkart);font-weight:400;font-size:32px;font-variation-settings:normal;
  background:var(--cb-card);padding:2px 16px 4px;transform:rotate(.8deg);box-shadow:0 4px 10px rgba(0,0,0,.25)}
${t} .ep-paper .ep-tabs{background:var(--cb-card);border-color:var(--cb-ink)}
${t} .ep-paper .ep-who{background:rgba(255,253,246,.85);padding:4px 12px;border-radius:4px}

/* "Your classes": a paper label stuck on the board. */
${t} .ep-paper h2.ep-big{display:inline-block;font-family:var(--chalkart);font-weight:400;font-size:46px;
  background:var(--cb-card);padding:6px 18px 10px;transform:rotate(-1.2deg);box-shadow:0 4px 10px rgba(0,0,0,.25)}
${t} .ep-paper h2.ep-big i{font-style:normal;color:var(--cb-red)}

/* Index cards: cream, a red rule under the heading, faint blue lines, and a
   red pushpin at the top. Each card is tilted just a little. */
${t} .ep-paper .ep-panel,${t} .ep-paper .ep-classlist{position:relative;border:0;border-radius:3px;padding:14px 20px 20px;
  background:repeating-linear-gradient(180deg,transparent 0 33px,rgba(70,120,190,.18) 33px 34px) 0 58px/100% calc(100% - 58px) no-repeat,var(--cb-card);
  box-shadow:0 8px 16px rgba(0,0,0,.28),0 1px 2px rgba(0,0,0,.2)}
${t} .ep-paper .ep-stack > .ep-panel:nth-child(odd),${t} .ep-paper .ep-stack > form > .ep-panel:nth-child(odd){transform:rotate(-.35deg)}
${t} .ep-paper .ep-stack > .ep-panel:nth-child(even){transform:rotate(.4deg)}
${t} .ep-paper .ep-classlist{transform:rotate(.5deg);padding:14px 10px 10px}
${t} .ep-paper .ep-panel::before,${t} .ep-paper .ep-classlist::before{content:"";position:absolute;top:-9px;left:50%;width:22px;height:22px;margin-left:-11px;
  border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff8a80 0 18%,#d32f2f 40%,#8e1b1b 100%);box-shadow:0 3px 4px rgba(0,0,0,.4)}
${t} .ep-paper .ep-panel > h2,${t} .ep-paper .ep-panel > h3{font-family:var(--hand);font-weight:700;font-size:30px;letter-spacing:0;
  border-bottom:2px solid #e06666;padding-bottom:6px}
${t} .ep-classlist button{border-bottom-color:rgba(70,120,190,.25)}
${t} .ep-classlist b{font-family:var(--hand);font-weight:700;font-size:25px}
${t} .ep-classlist span{font-family:var(--hand);font-size:18px}
/* The chosen class: marked with a yellow highlighter. */
${t} .ep-classlist button[aria-current]{background:linear-gradient(180deg,transparent 18%,#fff176 18% 86%,transparent 86%);color:var(--cb-ink);border-radius:0}
${t} .ep-classlist button[aria-current] span{color:var(--cb-ink)}
${t} .ep-addclass{font-family:var(--hand);font-weight:700;background:var(--cb-card);border-color:var(--cb-ink);box-shadow:0 4px 10px rgba(0,0,0,.2)}
${t} .ep-addclass[aria-current]{background:var(--cb-slate);color:var(--cb-chalk);border-color:var(--cb-slate)}

/* Fields and buttons on the cards. */
${t} .ep-paper .ep-field > label{font-family:var(--hand);font-weight:700;font-size:18px;letter-spacing:.1em}
${t} .ep-paper .ep-hint{font-family:var(--hand);font-size:19px}
${t} .ep-paper .ep-input{border-radius:4px;background:#fff}
${t} .ep-paper .ep-input.is-title{font-family:var(--hand);font-style:normal;font-weight:700;font-size:34px;background:none}
${t} .ep-paper .ep-lined{font-family:var(--hand);font-size:22px;
  background:linear-gradient(90deg,transparent 40px,#e06666 40px,#e06666 42px,transparent 42px),
    repeating-linear-gradient(#fff 0 39px,rgba(70,120,190,.3) 39px 40px);
  background-color:#fff;background-attachment:local;box-shadow:0 0 0 2px rgba(42,26,14,.55)}
${t} .ep-paper .ep-students .ep-student-name,${t} .ep-paper .ep-students .ep-input{font-family:var(--hand);font-size:23px}
${t} .ep-paper .ep-btn{border-radius:6px;font-family:var(--hand);font-weight:700}
${t} .ep-paper .ep-btn.is-primary{background:var(--cb-slate);border-color:var(--cb-slate);color:var(--cb-chalk)}
${t} .ep-paper .ep-btn.is-danger{border-color:var(--cb-red);color:var(--cb-red)}
${t} .ep-paper .ep-btn.is-danger.is-solid{background:var(--cb-red);color:#fff}
${t} .ep-paper .ep-csv{border-color:rgba(42,26,14,.35)}
${t} .ep-paper .ep-msg{font-family:var(--hand);background:#fff}

/* The Look menu. */
${t} .ep-lookpanel{font-family:var(--hand)}
${t} .ep-choices legend{font-family:var(--hand);font-weight:700}
${t} .ep-choice span{font-family:var(--hand);font-weight:700}

@media (prefers-reduced-motion:reduce){
  ${t} .ep-stage .ep-marks i{transition:none}
}
`;
