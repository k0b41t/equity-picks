// client/themes/midnight-library.ts — "Midnight Library": a quiet reading
// room at night. The calm theme: for test days, reading time, any subject.
//
// THE PICK STAGE: the teacher's own library image (made in Midjourney): tall
// dark bookshelves on the left, a rainy arched window with the moon on the
// right, a green banker's lamp, a dark polished desk. It lives in
// backgrounds/midnight-library.webp (1920x1080, about 118 KB). Over it:
//   - the name in gold-foil book lettering on dark leather glass with thin
//     brass rules, under a small brass "Now calling" label plate;
//   - "then …" typed on a little library checkout card;
//   - the Pick button as a round brass "date due" stamp, softly glowing;
//   - the tally as a row of book spines on a shelf: called students' spines
//     glow warm gold, the current one glows brightest, the rest stay dark.
// THE CLASSES PAPER (the card catalog): warm oak; each section is a cream
// catalog card (typed heading, red rule, faint blue lines, a punched hole),
// and the class list is a stack of drawer fronts with brass label holders.
//
// FONTS (SIL Open Font License, files and licenses in fonts/):
//   Playfair Display — names and headings (a classic book serif)
//   Courier Prime    — labels and cards (a typewriter)
// A browser only downloads these (and the image) while this theme is in use.
//
// COLORS (contrast checked):
//   gold foil #f3d98c..#d9a94a on dark glass #120d14 (11:1 or more)
//   parchment #efe3c8 text (14:1) · amber #f0c27a labels (10:1)
//   catalog card #fbf6e9 with ink #2b1d14 (15:1) · red #9b2c22 (7.4:1)
// Nothing moves except the soft glow on the stamp, which stops with
// "reduce motion".
import { themeScope } from "./scope";

const t = themeScope("midnight-library");

export const MIDNIGHT_LIBRARY_CSS = String.raw`
@font-face{font-family:"Playfair Display";src:url(/fonts/playfair-display.woff2) format("woff2");font-weight:400 900;font-style:normal;font-display:swap}
@font-face{font-family:"Playfair Display";src:url(/fonts/playfair-display-italic.woff2) format("woff2");font-weight:400 900;font-style:italic;font-display:swap}
@font-face{font-family:"Courier Prime";src:url(/fonts/courier-prime-400.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Courier Prime";src:url(/fonts/courier-prime-700.woff2) format("woff2");font-weight:700;font-display:swap}

${t}{
  --page:#120d14;
  --ml-glass:rgba(18,13,20,.84); --ml-parch:#efe3c8; --ml-amber:#f0c27a; --ml-brass:#c9a050; --ml-brass-dark:#7a5a24;
  --ml-foil:linear-gradient(180deg,#fbeaa8 0%,#f3d98c 35%,#d9a94a 70%,#f3d98c 100%);
  --ml-card:#fbf6e9; --ml-ink:#2b1d14; --ml-red:#9b2c22; --ml-oak:#6b4528;
  --book:"Playfair Display",Georgia,serif; --type:"Courier Prime","JetBrains Mono",monospace;
}

/* ═══════════ THE READING ROOM (Pick screen, welcome page) ═══════════ */
${t} .ep-stage{
  --fg:var(--ml-parch); --bg:#120d14; --accent:var(--ml-amber);
  --line:rgba(239,227,200,.35); --focus:var(--ml-amber);
  --hi:var(--ml-amber);
  --mark-done:var(--ml-amber); --mark-now:#fff2c4;
  --ring:var(--ml-amber);
  --coin:#1a1210; --on-coin:var(--ml-parch);
  /* The teacher's library image, with a quiet navy-to-brown gradient that
     shows while it loads. */
  --stage-bg:
    url(/backgrounds/midnight-library.webp) 50% 50%/cover no-repeat,
    linear-gradient(180deg,#1b1a33 0%,#16101a 60%,#0e0a10 100%);
}
/* A soft vignette darkening the edges (replaces Roll Call's grain). */
${t} .ep-stage::after{opacity:1;mix-blend-mode:normal;background:radial-gradient(120% 100% at 60% 40%,transparent 55%,rgba(8,5,10,.55) 100%)}

/* Header. */
${t} .ep-mark{font-family:var(--book);font-weight:500;font-style:italic;font-size:32px;letter-spacing:.01em;font-variation-settings:normal}
${t} .ep-mark i{font-weight:800;color:transparent;background:var(--ml-foil);-webkit-background-clip:text;background-clip:text}
${t} .ep-stage .ep-mark i{filter:drop-shadow(0 1px 0 rgba(0,0,0,.6))}
${t} .ep-mark span{display:none}
${t} .ep-tabs button{font-family:var(--type);font-weight:700;font-size:18px;letter-spacing:.12em;text-transform:uppercase}
${t} .ep-stage .ep-tabs{background:rgba(18,13,20,.7);border-color:rgba(201,160,80,.6)}
${t} .ep-stage .ep-tabs button[aria-current]{background:var(--ml-brass);color:#1a1210}
${t} .ep-who,${t} .ep-linkbtn{font-family:var(--type);font-size:17px}
${t} .ep-stage .ep-who{background:rgba(18,13,20,.6);padding:4px 12px;border-radius:4px}
${t} .ep-stage .ep-iconbtn{background:rgba(18,13,20,.6);border-color:rgba(201,160,80,.6)}

/* Class line: italic book title. */
${t} .ep-stage .ep-classpick select{font-family:var(--book);font-style:italic;font-weight:600;border-bottom:2px solid var(--ml-brass)}
${t} .ep-stage .ep-classpick::after{color:var(--ml-brass)}
${t} .ep-label,${t} .ep-meta{font-family:var(--type);font-weight:700;letter-spacing:.16em}
${t} .ep-stage .ep-meta{color:var(--ml-amber);text-shadow:0 1px 3px #000}

/* The name card: dark leather glass over the shelves, with thin brass rules
   above and below, fading out before the window. */
${t} .ep-stage .ep-callout{margin:min(12px,1.4vh) 0 0;padding:min(16px,2vh) 48px min(18px,2.2vh) 64px;
  background:linear-gradient(90deg,rgba(18,13,20,.86) 0%,rgba(18,13,20,.8) 44%,rgba(18,13,20,.35) 56%,transparent 64%);
  border-top:1.5px solid;border-bottom:1.5px solid;
  border-image:linear-gradient(90deg,rgba(201,160,80,.9) 0%,rgba(201,160,80,.6) 46%,transparent 62%) 1}
${t} .ep-stage .ep-ghost{display:none}

/* "Now calling" on a small brass label plate. */
${t} .ep-stage .ep-now{align-self:flex-start;color:#1a1210;background:linear-gradient(180deg,#e9cf8a,#c9a050);padding:3px 12px 2px;border-radius:3px;
  box-shadow:inset 0 0 0 1px #7a5a24,0 2px 4px rgba(0,0,0,.5);text-shadow:0 1px 0 rgba(255,255,255,.35);font-size:16px}
${t} .ep-stage .ep-now::after{display:none}

/* The name: gold-foil book lettering. */
${t} .ep-stage .ep-name{font-family:var(--book);font-weight:700;font-variation-settings:normal;letter-spacing:.005em;line-height:1.08;
  font-size:clamp(48px,min(10.5vw,18vh),176px);color:transparent;background:var(--ml-foil);-webkit-background-clip:text;background-clip:text;
  text-shadow:none;filter:drop-shadow(0 2px 0 rgba(0,0,0,.55)) drop-shadow(0 0 18px rgba(240,194,122,.25))}
${t} .ep-stage .ep-name.is-long{font-size:clamp(38px,min(7.6vw,12.5vh),124px)}
${t} .ep-stage .ep-name.is-xlong{font-size:clamp(30px,min(5.6vw,9vh),92px)}
${t} .ep-stage .ep-name .ep-waiting{font-style:italic;font-weight:500;-webkit-text-fill-color:var(--ml-parch);color:var(--ml-parch)}

/* "Then …": typed on a little library checkout card. */
${t} .ep-stage .ep-then{align-self:flex-start;gap:4px 14px;padding:8px 18px 9px;background:
    linear-gradient(var(--ml-red),var(--ml-red)) 0 7px/100% 2px no-repeat,
    repeating-linear-gradient(180deg,transparent 0 21px,rgba(60,90,160,.22) 21px 22px) 0 12px/100% 100% no-repeat,
    var(--ml-card);
  color:var(--ml-ink);border-radius:2px;transform:rotate(-1.2deg);box-shadow:0 6px 14px rgba(0,0,0,.5)}
${t} .ep-stage .ep-then .ep-label{color:var(--ml-red)}
${t} .ep-stage .ep-then b{font-family:var(--type);font-style:normal;font-weight:700;font-size:clamp(20px,3.8vh,30px);color:var(--ml-ink)}

/* The Pick button: a round brass "date due" stamp, softly glowing. */
${t} .ep-stage .ep-coin text{font-family:var(--type);font-weight:700;font-size:15px;letter-spacing:.2em;fill:var(--ml-amber)}
${t} .ep-stage .ep-pick{background:radial-gradient(circle at 50% 40%,#2a1d17,#140e10 75%);
  border:0;box-shadow:inset 0 0 0 3px #e9cf8a,inset 0 0 0 7px #7a5a24,inset 0 0 0 9px #c9a050,inset 0 0 28px rgba(240,194,122,.18),
    0 0 0 4px rgba(18,13,20,.75),0 0 0 6px rgba(201,160,80,.65),0 0 30px 6px rgba(240,194,122,.25);
  animation:ml-glow 4s ease-in-out infinite alternate}
@keyframes ml-glow{from{filter:brightness(1)}to{filter:brightness(1.12)}}
${t} .ep-stage .ep-pick:hover:not(:disabled){background:radial-gradient(circle at 50% 40%,#3a2a1f,#1a1210 75%)}
${t} .ep-stage .ep-pick .ep-pick-word{font-family:var(--book);font-style:italic;font-weight:700;font-size:calc(var(--coin-size) * .2);
  color:transparent;background:var(--ml-foil);-webkit-background-clip:text;background-clip:text}
${t} .ep-stage .ep-pick .ep-pick-key{font-family:var(--type);font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--ml-amber);
  border-top:1.5px solid var(--ml-brass)}

/* The tally: book spines on a shelf. Spines vary a little in height; called
   ones glow warm gold, the current one brightest, the rest stay dark. */
${t} .ep-stage .ep-tally{background:linear-gradient(180deg,transparent,rgba(10,7,12,.55) 40%)}
${t} .ep-stage .ep-count{font-family:var(--type);font-weight:700;letter-spacing:.14em;color:var(--ml-parch)}
${t} .ep-stage .ep-count b{font-family:var(--book);font-weight:700;color:transparent;background:var(--ml-foil);-webkit-background-clip:text;background-clip:text}
${t} .ep-stage .ep-marks{gap:2px;align-items:flex-end;height:min(58px,7.4vh);padding:0 4px;
  border-bottom:5px solid #5a3a22;box-shadow:0 3px 0 #2a1a10}
${t} .ep-stage .ep-marks i{border:0;border-radius:2px 2px 0 0;height:100%;
  background:linear-gradient(180deg,transparent 0 14%,rgba(201,160,80,.35) 14% 17%,transparent 17% 80%,rgba(201,160,80,.35) 80% 83%,transparent 83%),
    linear-gradient(90deg,#2b1d1a,#3d2a24 50%,#2b1d1a)}
${t} .ep-stage .ep-marks i:nth-child(3n+1){height:88%}
${t} .ep-stage .ep-marks i:nth-child(4n+2){height:94%}
${t} .ep-stage .ep-marks i.is-done{background:
    linear-gradient(180deg,transparent 0 14%,rgba(90,60,20,.55) 14% 17%,transparent 17% 80%,rgba(90,60,20,.55) 80% 83%,transparent 83%),
    linear-gradient(90deg,#b98a3c,#e2b86a 50%,#b98a3c);box-shadow:0 0 8px rgba(240,194,122,.35)}
${t} .ep-stage .ep-marks i.is-now{height:100%;background:linear-gradient(90deg,#f0d48e,#fff2c4 50%,#f0d48e);box-shadow:0 0 14px rgba(255,236,170,.8)}
${t} .ep-stage .ep-switch{font-family:var(--type);font-weight:700;background:rgba(18,13,20,.7)}

/* Welcome page and empty states: on the dark glass. */
${t} .ep-stage .ep-welcome,${t} .ep-stage .ep-empty{margin-left:0;padding-left:64px;max-width:62vw;
  background:linear-gradient(90deg,rgba(18,13,20,.86) 0%,rgba(18,13,20,.75) 70%,transparent 100%)}
${t} .ep-stage .ep-welcome h2,${t} .ep-stage .ep-empty h2{font-family:var(--book);font-weight:700;font-variation-settings:normal;letter-spacing:0}
${t} .ep-stage .ep-welcome h2 i,${t} .ep-stage .ep-empty h2 i{font-weight:700;color:transparent;background:var(--ml-foil);-webkit-background-clip:text;background-clip:text}
${t} .ep-stage .ep-welcome p{font-family:var(--book);font-style:italic}
${t} .ep-stage .ep-welcome p.ep-label{font-family:var(--type);font-style:normal;color:var(--ml-amber)}

/* Buttons. */
${t} .ep-btn{border-radius:4px;font-family:var(--type);font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:17px}
${t} .ep-stage .ep-btn.is-primary{background:var(--ml-brass);border-color:var(--ml-brass);color:#1a1210}

/* ═══════════ THE CARD CATALOG (Classes screen) ═══════════ */
${t} .ep-paper{
  --fg:var(--ml-parch); --bg:#2b1d14; --accent:var(--ml-amber); --line:rgba(239,227,200,.35); --focus:var(--ml-amber);
  background:
    repeating-linear-gradient(90deg,rgba(0,0,0,.08) 0 2px,transparent 2px 9px,rgba(255,255,255,.03) 9px 11px,transparent 11px 23px),
    linear-gradient(180deg,#7a4f2e 0%,#6b4528 50%,#5a3a22 100%);
}
${t} .ep-paper .ep-mark i{color:transparent}
${t} .ep-paper .ep-tabs{background:rgba(26,18,16,.55);border-color:rgba(201,160,80,.7)}
${t} .ep-paper .ep-tabs button[aria-current]{background:var(--ml-brass);color:#1a1210}
${t} .ep-paper h2.ep-big{font-family:var(--book);font-weight:700;font-size:clamp(36px,4.2vw,54px);text-shadow:0 2px 0 rgba(0,0,0,.4)}
${t} .ep-paper h2.ep-big i{font-weight:700;color:transparent;background:var(--ml-foil);-webkit-background-clip:text;background-clip:text}

/* Each section is a catalog card: cream, typed heading, red rule, faint
   blue lines, and the punched hole at the bottom. */
${t} .ep-paper .ep-panel{--fg:var(--ml-ink);color:var(--ml-ink);position:relative;padding:0 24px 34px;border-radius:3px;
  background:repeating-linear-gradient(180deg,transparent 0 31px,rgba(60,90,160,.16) 31px 32px) 0 58px/100% calc(100% - 58px) no-repeat,var(--ml-card);
  box-shadow:0 10px 24px rgba(0,0,0,.4)}
${t} .ep-paper .ep-panel::after{content:"";position:absolute;bottom:10px;left:50%;width:16px;height:16px;margin-left:-8px;border-radius:50%;
  background:#5a3a22;box-shadow:inset 0 2px 3px rgba(0,0,0,.6)}
${t} .ep-paper .ep-panel > h2,${t} .ep-paper .ep-panel > h3{margin:0 -24px 6px;padding:14px 24px 8px;border-bottom:2px solid var(--ml-red);
  font-family:var(--type);font-weight:700;font-size:24px;letter-spacing:.06em;text-transform:uppercase}

/* The class list: drawer fronts with brass label holders and pulls. */
${t} .ep-classlist{border:0;display:flex;flex-direction:column;gap:10px}
${t} .ep-classlist button{position:relative;padding:12px 14px 22px;border:0;border-radius:4px;color:var(--ml-ink);
  background:linear-gradient(180deg,#8a5a34,#6b4528);box-shadow:inset 0 0 0 2px rgba(0,0,0,.25),0 4px 8px rgba(0,0,0,.35)}
${t} .ep-classlist b{font-family:var(--type);font-weight:700;font-size:20px;background:var(--ml-card);padding:4px 10px;border-radius:2px;
  box-shadow:0 0 0 3px #c9a050,0 0 0 4px #7a5a24}
${t} .ep-classlist span{font-family:var(--type);font-weight:700;color:var(--ml-parch)}
${t} .ep-classlist button::after{content:"";position:absolute;left:50%;bottom:6px;width:44px;height:9px;margin-left:-22px;border-radius:0 0 12px 12px;
  border:3px solid #c9a050;border-top:0}
${t} .ep-classlist button[aria-current]{background:linear-gradient(180deg,#a8743f,#86562f);box-shadow:inset 0 0 0 2px var(--ml-amber),0 0 16px rgba(240,194,122,.45)}
${t} .ep-classlist button[aria-current] span{color:#fff2c4}
${t} .ep-addclass{font-family:var(--type);font-weight:700;letter-spacing:.08em;text-transform:uppercase;border-color:rgba(239,227,200,.6);color:var(--ml-parch);
  background:rgba(26,18,16,.3)}
${t} .ep-addclass[aria-current]{border-style:solid;background:var(--ml-brass);border-color:var(--ml-brass);color:#1a1210}
${t} .ep-paper .ep-field > label{font-family:var(--type);font-weight:700}
${t} .ep-paper .ep-hint{font-family:var(--book);font-style:italic}
${t} .ep-paper .ep-input{border-radius:2px;border-color:var(--ml-ink)}
${t} .ep-paper .ep-input.is-title{font-family:var(--book);font-style:italic;font-weight:600;font-size:34px}
${t} .ep-paper .ep-lined{font-family:var(--type);font-size:21px;border-radius:2px;box-shadow:0 0 0 2px rgba(43,29,20,.6);
  background:linear-gradient(90deg,transparent 40px,var(--ml-red) 40px,var(--ml-red) 42px,transparent 42px),
    repeating-linear-gradient(#fffdf6 0 39px,rgba(60,90,160,.22) 39px 40px);background-color:#fffdf6;background-attachment:local}
${t} .ep-paper .ep-students .ep-student-name,${t} .ep-paper .ep-students .ep-input{font-family:var(--book);font-size:24px}
${t} .ep-paper .ep-btn{background:#fffdf6;border-color:var(--ml-ink)}
${t} .ep-paper .ep-btn.is-primary{background:#2b1d14;border-color:#2b1d14;color:#f3d98c}
${t} .ep-paper .ep-btn.is-danger{border-color:var(--ml-red);color:var(--ml-red)}
${t} .ep-paper .ep-btn.is-danger.is-solid{background:var(--ml-red);color:#fff}
${t} .ep-msg{border-radius:2px;font-family:var(--type)}
${t} .ep-paper .ep-who{background:rgba(26,18,16,.45);padding:4px 12px;border-radius:4px}

/* The Look menu. */
${t} .ep-lookpanel{border-radius:4px;border-color:var(--ml-brass)}
${t} .ep-choices legend{font-family:var(--type);font-weight:700}
${t} .ep-choice span{font-family:var(--type);font-weight:700;font-size:16px;border-radius:3px}

@media (prefers-reduced-motion:reduce){ ${t} .ep-stage .ep-pick{animation:none} }
`;
