// client/themes/comic-book.ts — "Comic Book": a pop-art comic page.
//
// THE PICK STAGE: a yellow sunburst background with halftone dots. The middle
// of the screen is a white comic panel with a thick ink border; "Now calling"
// is a yellow caption box, the name is bold red comic lettering with a black
// outline and offset shadow, and "then …" sits in a speech bubble. The Pick
// button is a jagged red starburst ("PICK!"), and the tally is a strip of
// little inked boxes that fill red as students are called.
// THE CLASSES PAPER: a newsprint page; every section is an inked comic panel
// with a hard shadow and a yellow caption-box heading.
// (All original artwork: no real comic characters or publisher marks.)
//
// FONTS (SIL Open Font License, files and licenses in fonts/):
//   Bangers    — names, headings, the PICK! burst (comic headline lettering)
//   Comic Neue — everything else (clean, readable comic lettering)
// A browser only downloads these while the Comic Book theme is in use.
//
// COLORS (contrast checked):
//   ink #111111 on yellow #ffd400 (14:1), on paper #fffaf0 (18:1)
//   red #d7192a (name fill, always with a black outline) · dark red #b3141f
//   with white text (6.8:1) · blue #1a56c4 with white text (6.6:1)
import { themeScope } from "./scope";

const t = themeScope("comic-book");

// Halftone dots, used for shading.
const DOTS = (color: string, size = 10) =>
  `radial-gradient(${color} 26%,transparent 28%) 0 0/${size}px ${size}px`;

// The jagged starburst outline of the PICK! button.
const BURST =
  "polygon(50% 0%,59% 16%,75% 6%,74% 25%,93% 22%,83% 38%,100% 46%,84% 56%,95% 72%,76% 72%,78% 92%,61% 81%,50% 100%,40% 82%,22% 93%,24% 73%,4% 74%,16% 57%,0% 47%,17% 38%,6% 21%,26% 25%,24% 6%,41% 17%)";

export const COMIC_BOOK_CSS = String.raw`
@font-face{font-family:"Bangers";src:url(/fonts/bangers.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Comic Neue";src:url(/fonts/comic-neue-400.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Comic Neue";src:url(/fonts/comic-neue-700.woff2) format("woff2");font-weight:700;font-display:swap}

${t}{
  --page:#ffd400;
  --cm-ink:#111111; --cm-yellow:#ffd400; --cm-paper:#fffaf0; --cm-red:#d7192a; --cm-darkred:#b3141f; --cm-blue:#1a56c4;
  --pow:"Bangers","Comic Neue",sans-serif; --letter:"Comic Neue","Instrument Sans",sans-serif;
}

/* ═══════════ THE COMIC PAGE (Pick screen, welcome page) ═══════════ */
${t} .ep-stage{
  --fg:var(--cm-ink); --bg:var(--cm-paper); --accent:var(--cm-red);
  --line:rgba(17,17,17,.45); --focus:var(--cm-blue);
  --hi:var(--cm-red);
  --mark-done:var(--cm-red); --mark-now:var(--cm-yellow);
  --ring:var(--cm-ink);
  --coin:var(--cm-red); --on-coin:#fff;
  --stage-bg:
    ${DOTS("rgba(215,25,42,.16)", 12)},
    repeating-conic-gradient(from 0deg at 84% 74%,#ffd400 0 7deg,#ffe24d 7deg 14deg);
  font-family:var(--letter);
}
${t} .ep-stage::after{display:none}

/* Header */
${t} .ep-stage .ep-mark,${t} .ep-paper .ep-mark{font-family:var(--pow);font-weight:400;font-size:40px;letter-spacing:.03em;font-variation-settings:normal;
  color:var(--cm-ink)}
${t} .ep-mark i{font-style:normal;font-weight:400;color:var(--cm-red);-webkit-text-stroke:1.5px var(--cm-ink);paint-order:stroke fill;
  text-shadow:3px 3px 0 var(--cm-ink)}
${t} .ep-tabs{border:3px solid var(--cm-ink);background:var(--cm-paper);box-shadow:4px 4px 0 var(--cm-ink)}
${t} .ep-tabs button{font-family:var(--pow);font-weight:400;font-size:24px;letter-spacing:.06em}
${t} .ep-who{font-family:var(--letter);font-weight:700;font-size:18px}
${t} .ep-linkbtn{font-family:var(--letter);font-weight:700;font-size:18px;border-bottom-width:3px}
${t} .ep-iconbtn{border:3px solid var(--cm-ink);background:var(--cm-paper);box-shadow:3px 3px 0 var(--cm-ink)}
/* The Look button while its menu is open: ink-filled with a paper icon (the
   base rule's paper-on-paper icon would vanish under this theme's paper fill). */
${t} .ep-iconbtn[aria-expanded="true"]{background:var(--cm-ink);color:var(--cm-paper)}

/* Class line */
${t} .ep-stage .ep-classpick select{font-family:var(--pow);font-style:normal;font-weight:400;letter-spacing:.03em;border-bottom:4px solid var(--cm-ink)}
${t} .ep-stage .ep-classpick::after{color:var(--cm-ink)}
${t} .ep-label,${t} .ep-meta{font-family:var(--letter);font-weight:700;letter-spacing:.1em}

/* The panel: a white comic frame filling the middle of the page. */
${t} .ep-stage .ep-callout{margin:min(14px,1.6vh) 48px 0;background:${DOTS("rgba(26,86,196,.07)", 9)},var(--cm-paper);
  border:5px solid var(--cm-ink);box-shadow:8px 8px 0 var(--cm-ink);padding:min(18px,2vh) 36px;overflow:hidden}

/* "Now calling": a yellow caption box. */
${t} .ep-stage .ep-now{align-self:flex-start;background:var(--cm-yellow);color:var(--cm-ink);border:3px solid var(--cm-ink);
  padding:2px 12px;font-family:var(--pow);font-weight:400;font-size:22px;letter-spacing:.12em;transform:rotate(-1.5deg)}
${t} .ep-stage .ep-now::after{display:none}

/* The name: bold red comic lettering, black outline, offset ink shadow. */
${t} .ep-stage .ep-name{font-family:var(--pow);font-weight:400;font-variation-settings:normal;letter-spacing:.03em;line-height:1;
  font-size:clamp(56px,min(13vw,21vh),210px);
  color:var(--cm-red);-webkit-text-stroke:.035em var(--cm-ink);paint-order:stroke fill;
  text-shadow:.06em .06em 0 var(--cm-ink);transform:rotate(-1.5deg);transform-origin:left center}
${t} .ep-stage .ep-name.is-long{font-size:clamp(44px,min(9.5vw,14vh),150px)}
${t} .ep-stage .ep-name.is-xlong{font-size:clamp(34px,min(7vw,10vh),110px)}
${t} .ep-stage .ep-name .ep-waiting{font-family:var(--letter);font-weight:700;font-style:normal;color:var(--cm-ink);
  -webkit-text-stroke:0;text-shadow:none;letter-spacing:0}

/* "then …": a speech bubble with a little tail. */
${t} .ep-stage .ep-then{position:relative;isolation:isolate;align-self:flex-start;background:#fff;border:3px solid var(--cm-ink);border-radius:999px;
  padding:4px 22px 6px;margin-left:24px}
${t} .ep-stage .ep-then::before{content:"";position:absolute;left:26px;top:-17px;width:20px;height:16px;background:#fff;
  clip-path:polygon(0 100%,100% 100%,20% 0);box-shadow:none}
${t} .ep-stage .ep-then::after{content:"";position:absolute;left:23px;top:-22px;width:26px;height:20px;background:var(--cm-ink);z-index:-1;
  clip-path:polygon(0 100%,100% 100%,15% 0)}
${t} .ep-stage .ep-then b{font-family:var(--pow);font-style:normal;font-weight:400;letter-spacing:.04em;color:var(--cm-blue)}

/* The big number: blue halftone, behind the lettering. */
${t} .ep-stage .ep-ghost{font-family:var(--pow);font-weight:400;font-style:normal;right:20px;
  color:transparent;-webkit-text-stroke:3px rgba(26,86,196,.35);
  background:${DOTS("rgba(26,86,196,.35)", 8)};-webkit-background-clip:text;background-clip:text}

/* The PICK! button: a jagged red starburst with a black outline. */
${t} .ep-stage .ep-coin{right:20px;bottom:6px}
${t} .ep-stage .ep-coin text{font-family:var(--pow);font-size:20px;letter-spacing:.16em}
${t} .ep-stage .ep-pick{width:calc(var(--coin-size) * .86);height:calc(var(--coin-size) * .86);background:transparent;border-radius:0;
  box-shadow:none;
  filter:drop-shadow(3px 0 0 var(--cm-ink)) drop-shadow(-3px 0 0 var(--cm-ink)) drop-shadow(0 3px 0 var(--cm-ink)) drop-shadow(0 -3px 0 var(--cm-ink))
    drop-shadow(5px 5px 0 var(--cm-ink))}
${t} .ep-stage .ep-pick::before{content:"";position:absolute;inset:0;clip-path:${BURST};
  background:${DOTS("rgba(0,0,0,.14)", 8)},var(--cm-red)}
${t} .ep-stage .ep-pick > *{position:relative}
${t} .ep-stage .ep-pick .ep-pick-word{font-family:var(--pow);font-style:normal;font-weight:400;letter-spacing:.04em;
  font-size:calc(var(--coin-size) * .2);color:var(--cm-yellow);-webkit-text-stroke:.05em var(--cm-ink);paint-order:stroke fill;
  text-shadow:.05em .05em 0 var(--cm-ink);transform:rotate(-6deg)}
${t} .ep-stage .ep-pick .ep-pick-word::after{content:"!"}
${t} .ep-stage .ep-pick .ep-pick-key{font-family:var(--letter);font-weight:700;color:#fff;border-top-color:#fff}

/* The tally: little inked boxes that fill with red halftone. */
${t} .ep-stage .ep-count{font-family:var(--letter);font-weight:700}
${t} .ep-stage .ep-count b{font-family:var(--pow);font-weight:400;letter-spacing:.03em;color:var(--cm-red);
  -webkit-text-stroke:.03em var(--cm-ink);paint-order:stroke fill;text-shadow:3px 3px 0 var(--cm-ink)}
${t} .ep-stage .ep-count.is-right b{color:var(--cm-blue)}
${t} .ep-stage .ep-marks i{border:3px solid var(--cm-ink);border-radius:2px;background:#fff}
${t} .ep-stage .ep-marks i.is-done{background:${DOTS("rgba(0,0,0,.22)", 6)},var(--cm-red);border-color:var(--cm-ink)}
${t} .ep-stage .ep-marks i.is-now{background:var(--cm-yellow);border-color:var(--cm-ink);box-shadow:3px 3px 0 var(--cm-ink)}
${t} .ep-stage .ep-switch{font-family:var(--letter);font-weight:700;border:3px solid var(--cm-ink);background:var(--cm-paper);box-shadow:3px 3px 0 var(--cm-ink)}
${t} .ep-stage .ep-switch b{color:var(--cm-darkred)}

/* Welcome page and empty states. */
${t} .ep-stage .ep-welcome h2,${t} .ep-stage .ep-empty h2{font-family:var(--pow);font-weight:400;font-variation-settings:normal;letter-spacing:.03em;
  color:#fff;-webkit-text-stroke:.03em var(--cm-ink);paint-order:stroke fill;text-shadow:.06em .06em 0 var(--cm-ink)}
${t} .ep-stage .ep-welcome h2 i,${t} .ep-stage .ep-empty h2 i{font-style:normal;color:var(--cm-red)}
${t} .ep-stage .ep-welcome p{font-family:var(--letter);font-weight:700;background:var(--cm-paper);border:3px solid var(--cm-ink);padding:8px 14px;box-shadow:5px 5px 0 var(--cm-ink)}
${t} .ep-stage .ep-welcome p{align-self:flex-start}
${t} .ep-stage .ep-welcome p.ep-label{background:var(--cm-yellow)}
${t} .ep-stage .ep-welcome .ep-marks i.is-done{background:var(--cm-red)}

/* Buttons everywhere: chunky, inked, with a hard shadow that presses in. */
${t} .ep-btn{border-radius:6px;border:3px solid var(--cm-ink);font-family:var(--letter);font-weight:700;letter-spacing:.04em;text-transform:uppercase;
  background:#fff;color:var(--cm-ink);box-shadow:4px 4px 0 var(--cm-ink);transition:transform .05s,box-shadow .05s}
${t} .ep-btn:active:not(:disabled){transform:translate(4px,4px);box-shadow:none}
${t} .ep-btn.is-primary,${t} .ep-stage .ep-btn.is-primary{background:var(--cm-blue);border-color:var(--cm-ink);color:#fff}
${t} .ep-btn.is-danger{color:var(--cm-darkred);border-color:var(--cm-ink)}
${t} .ep-btn.is-danger.is-solid{background:var(--cm-darkred);color:#fff}

/* ═══════════ THE NEWSPRINT PAGE (Classes screen) ═══════════ */
${t} .ep-paper{
  --fg:var(--cm-ink); --bg:var(--cm-paper); --accent:var(--cm-red); --line:rgba(17,17,17,.3); --focus:var(--cm-blue);
  background:${DOTS("rgba(26,86,196,.12)", 11)},#fff3d6;
  font-family:var(--letter);
}
${t} .ep-paper h2.ep-big{font-family:var(--pow);font-weight:400;font-size:56px;letter-spacing:.03em;
  color:var(--cm-yellow);-webkit-text-stroke:.035em var(--cm-ink);paint-order:stroke fill;text-shadow:.06em .06em 0 var(--cm-ink)}
${t} .ep-paper h2.ep-big i{font-style:normal;color:var(--cm-red)}

/* Every section is a comic panel, with its heading in a yellow caption box
   stuck over the top-left corner. */
${t} .ep-paper .ep-panel,${t} .ep-classlist{background:#fff;border:4px solid var(--cm-ink);box-shadow:7px 7px 0 var(--cm-ink);border-radius:0}
${t} .ep-paper .ep-panel{padding:0 20px 20px;margin-top:14px}
${t} .ep-paper .ep-panel > h2,${t} .ep-paper .ep-panel > h3{align-self:flex-start;margin:-18px 0 4px -6px;padding:2px 14px;
  background:var(--cm-yellow);border:3px solid var(--cm-ink);transform:rotate(-1deg);
  font-family:var(--pow);font-weight:400;font-size:28px;letter-spacing:.06em}
${t} .ep-classlist b{font-family:var(--pow);font-weight:400;font-size:28px;letter-spacing:.03em}
${t} .ep-classlist span{font-family:var(--letter);font-weight:700}
${t} .ep-classlist button{border-bottom:3px solid var(--cm-ink)}
${t} .ep-classlist li:last-child button{border-bottom:0}
${t} .ep-classlist button[aria-current]{background:var(--cm-blue);color:#fff;border-radius:0}
${t} .ep-classlist button[aria-current] span{color:#fff}
${t} .ep-addclass{border:3px dashed var(--cm-ink);border-radius:0;font-family:var(--pow);font-weight:400;font-size:24px;letter-spacing:.06em;background:#fff}
${t} .ep-addclass[aria-current]{background:var(--cm-ink);color:var(--cm-yellow)}
${t} .ep-paper .ep-field > label{font-family:var(--letter);font-weight:700}
${t} .ep-paper .ep-input{border:3px solid var(--cm-ink);border-radius:0}
${t} .ep-paper .ep-input.is-title{font-family:var(--pow);font-style:normal;font-size:40px;letter-spacing:.03em;border:0;border-bottom:4px solid var(--cm-ink)}
${t} .ep-paper .ep-lined{font-family:var(--letter);font-weight:700;border-radius:0;box-shadow:0 0 0 3px var(--cm-ink)}
${t} .ep-paper .ep-students li{border-bottom:2px dashed rgba(17,17,17,.35)}
${t} .ep-paper .ep-students .ep-student-name,${t} .ep-paper .ep-students .ep-input{font-family:var(--pow);font-size:26px;letter-spacing:.03em}
${t} .ep-paper .ep-csv{border:3px dashed rgba(17,17,17,.45);border-radius:0}
${t} .ep-msg{border:3px solid var(--cm-ink);border-left-width:10px;border-radius:0;background:#fff}

/* The Look menu: a panel too. */
${t} .ep-lookpanel{border:4px solid var(--cm-ink);border-radius:0;box-shadow:7px 7px 0 var(--cm-ink);font-family:var(--letter)}
${t} .ep-choices legend{font-family:var(--pow);font-size:22px;letter-spacing:.08em}
${t} .ep-choice span{font-family:var(--letter);font-weight:700;border:3px solid var(--cm-ink);border-radius:4px}
`;
