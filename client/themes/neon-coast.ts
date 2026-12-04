// client/themes/neon-coast.ts — "Neon Coast": a tropical neon city at sunset.
//
// (An original design in the spirit of Miami-style neon nights: no logos,
// names or artwork from any game or film.)
//
// THE PICK STAGE (sunset): a purple-to-pink-to-gold sky with a low glowing
// sun; an Art Deco hotel skyline with neon trim and lit windows on the
// horizon; the ocean along the bottom with sun streaks on the water; palm
// silhouettes framing both edges. The name sits on dark glass (fading out to
// the right, so the sunset shows) with Art Deco corners, in tall bold letters with a hot-pink neon glow, under a
// script "neon sign" label. "Then …" arrives like a text message on a phone,
// the Pick button is a neon-tube sign, and the tally is a strip of glowing
// neon pills.
// THE CLASSES PAPER (Ocean Drive by day): pastel pink-and-mint Art Deco
// stripes; each section is a stepped Deco sign panel.
//
// FONTS (SIL Open Font License, files and licenses in fonts/):
//   Anton    — names and headings (tall, bold, condensed)
//   Pacifico — script accents, like neon hotel signs
// A browser only downloads these while the Neon Coast theme is in use.
//
// COLORS (contrast checked):
//   night glass #160a2b · white text (18:1) · neon pink #ff4fa3 (6.3:1)
//   aqua #3ff0d8 (13:1) · sun gold #ffc24b (11:1) — on the glass
//   day paper: plum ink #3a0f3f on pastel (13:1) · deep pink #c2185b with
//   white (5.6:1) · teal #00796b with white (5.3:1)
import { themeScope } from "./scope";

const t = themeScope("neon-coast");

const svg = (w: number, h: number, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`,
  )}")`;

// A palm tree silhouette: a gently curved trunk and drooping fronds.
function palm(flip: boolean): string {
  const fronds = [
    "M150 70C110 40 60 40 20 70C60 58 100 60 150 76Z",
    "M150 70C120 20 80 0 40 4C80 18 112 40 148 78Z",
    "M150 70C160 20 190 -2 236 2C196 16 168 40 154 78Z",
    "M150 70C200 40 250 44 290 74C250 62 204 62 152 78Z",
    "M150 72C120 90 92 130 86 170C104 130 128 104 152 82Z",
    "M152 72C190 92 214 130 216 168C200 130 178 104 150 82Z",
    "M150 70C140 30 150 8 166 0C158 26 156 46 154 76Z",
  ].map((d) => `<path d='${d}'/>`).join("");
  const trunk = "<path d='M142 76C138 200 120 330 96 470H124C142 330 158 200 160 76Z'/>";
  const rings = Array.from({ length: 12 }, (_, i) => {
    const y = 110 + i * 30;
    return `<path d='M${130 - i * 2.2} ${y}q14 6 30 0' stroke='#000' stroke-opacity='.25' fill='none' stroke-width='3'/>`;
  }).join("");
  return svg(300, 470, `<g fill='#1a0b2e' ${flip ? "transform='translate(300 0) scale(-1 1)'" : ""}>${fronds}${trunk}${rings}</g>`);
}

// The Art Deco skyline: stepped hotel towers with vertical fins, neon trim
// along the rooflines, and a scatter of lit windows. It repeats sideways.
function skyline(): string {
  const towers: string[] = [];
  const trims: string[] = [];
  const windows: string[] = [];
  const neon = ["#ff4fa3", "#3ff0d8", "#ffc24b"];
  const plan = [
    [0, 110, 90], [90, 150, 70], [160, 90, 110], [270, 170, 80], [350, 120, 120],
    [470, 190, 70], [540, 100, 100], [640, 160, 90], [730, 130, 110], [840, 180, 80],
    [920, 110, 120], [1040, 150, 90], [1130, 120, 70],
  ];
  plan.forEach(([x, h, w], i) => {
    const top = 220 - h;
    // body, a stepped crown, and a center fin
    towers.push(`<rect x='${x}' y='${top}' width='${w}' height='${h}'/>`);
    towers.push(`<rect x='${x + w * 0.15}' y='${top - 14}' width='${w * 0.7}' height='14'/>`);
    towers.push(`<rect x='${x + w * 0.32}' y='${top - 26}' width='${w * 0.36}' height='12'/>`);
    towers.push(`<rect x='${x + w * 0.46}' y='${top - 46}' width='${w * 0.08}' height='20'/>`);
    trims.push(`<rect x='${x + 4}' y='${top + 6}' width='${w - 8}' height='3' fill='${neon[i % 3]}'/>`);
    trims.push(`<rect x='${x + w * 0.15}' y='${top - 14}' width='${w * 0.7}' height='2' fill='${neon[(i + 1) % 3]}'/>`);
    for (let r = 0; r < Math.floor((h - 24) / 18); r++) {
      for (let c = 0; c < Math.floor((w - 12) / 14); c++) {
        if ((r * 7 + c * 3 + i) % 5 === 0) {
          windows.push(`<rect x='${x + 8 + c * 14}' y='${top + 20 + r * 18}' width='6' height='8'/>`);
        }
      }
    }
  });
  return svg(1200, 220,
    `<g fill='#241238'>${towers.join("")}</g><g>${trims.join("")}</g><g fill='#ffd27a' fill-opacity='.85'>${windows.join("")}</g>`);
}

const PALM_LEFT = palm(false);
const PALM_RIGHT = palm(true);
const SKYLINE = skyline();

export const NEON_COAST_CSS = String.raw`
@font-face{font-family:"Anton";src:url(/fonts/anton.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Pacifico";src:url(/fonts/pacifico.woff2) format("woff2");font-weight:400;font-display:swap}

${t}{
  --page:#2a0f4d;
  --nc-glass:rgba(22,10,43,.82); --nc-night:#160a2b; --nc-pink:#ff4fa3; --nc-aqua:#3ff0d8; --nc-gold:#ffc24b;
  --nc-plum:#3a0f3f; --nc-deeppink:#c2185b; --nc-teal:#00796b;
  --tall:"Anton","Instrument Sans",sans-serif; --script:"Pacifico","Instrument Sans",cursive;
}

/* ═══════════ SUNSET (Pick screen, welcome page) ═══════════ */
${t} .ep-stage{
  --fg:#ffffff; --bg:var(--nc-night); --accent:var(--nc-pink);
  --line:rgba(255,255,255,.4); --focus:var(--nc-aqua);
  --hi:var(--nc-aqua);
  --mark-done:var(--nc-pink); --mark-now:var(--nc-aqua);
  --ring:var(--nc-gold);
  --coin:var(--nc-night); --on-coin:#fff;
  /* The sky: night purple at the top, hot pink, then gold at the horizon,
     with a big soft sun sinking behind the skyline. */
  --stage-bg:
    radial-gradient(30vh 30vh at 70% 80%,#fff3c4 0%,#ffcf6b 34%,rgba(255,140,90,.0) 72%),
    linear-gradient(180deg,#2a0f4d 0%,#5b1a6e 28%,#b8326f 52%,#ff6f61 70%,#ffb15e 82%,#ffcf6b 86%);
}
/* The horizon: the Art Deco skyline, with the palms framing both edges. */
${t} .ep-stage::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
  background:
    ${PALM_LEFT} left -40px bottom 6vh/auto min(78vh,600px) no-repeat,
    ${PALM_RIGHT} right -50px bottom 5vh/auto min(70vh,540px) no-repeat,
    ${SKYLINE} left bottom 14vh/auto min(26vh,220px) repeat-x}
/* The ocean along the bottom, with sun streaks on the water. (Replaces
   Roll Call's film grain.) */
${t} .ep-stage::after{inset:auto 0 0 0;height:14.5vh;opacity:1;mix-blend-mode:normal;
  background:
    repeating-linear-gradient(180deg,transparent 0 5px,rgba(255,207,107,.55) 5px 7px,transparent 7px 13px) 70% 0/22vw 100% no-repeat,
    repeating-linear-gradient(180deg,transparent 0 9px,rgba(255,79,163,.35) 9px 10px,transparent 10px 18px) 70% 0/46vw 100% no-repeat,
    linear-gradient(180deg,#3b2470 0%,#1d1650 50%,#0e0c33 100%)}

/* Header: the wordmark as a neon script sign. */
${t} .ep-stage .ep-top{background:linear-gradient(180deg,rgba(22,10,43,.55),transparent);padding-bottom:10px}
${t} .ep-mark{font-family:var(--script);font-weight:400;font-size:34px;letter-spacing:0;font-variation-settings:normal}
${t} .ep-stage .ep-mark{color:#fff;text-shadow:0 0 6px var(--nc-aqua),0 0 18px var(--nc-aqua)}
${t} .ep-mark i{font-style:normal;font-weight:400}
${t} .ep-stage .ep-mark i{color:#fff;text-shadow:0 0 6px var(--nc-pink),0 0 18px var(--nc-pink),0 0 34px var(--nc-pink)}
${t} .ep-mark span{display:none}
${t} .ep-tabs button{font-family:var(--tall);font-weight:400;font-size:21px;letter-spacing:.08em;text-transform:uppercase}
${t} .ep-stage .ep-tabs{background:rgba(22,10,43,.6)}
${t} .ep-stage .ep-tabs button[aria-current]{background:var(--nc-pink);color:#fff;box-shadow:0 0 16px var(--nc-pink)}
${t} .ep-stage .ep-who{background:rgba(22,10,43,.6);padding:4px 12px;border-radius:999px}
${t} .ep-stage .ep-iconbtn{background:rgba(22,10,43,.6)}

/* Class line. */
${t} .ep-stage .ep-classline{width:fit-content;margin-left:48px;padding:min(10px,1.4vh) 18px 6px;border-radius:12px;background:rgba(22,10,43,.6)}
${t} .ep-stage .ep-classpick select{font-family:var(--tall);font-style:normal;font-weight:400;letter-spacing:.04em;text-transform:uppercase;
  border-bottom:3px solid var(--nc-pink)}
${t} .ep-stage .ep-classpick::after{color:var(--nc-pink)}
${t} .ep-stage .ep-meta{color:var(--nc-gold)}

/* The card: dark glass behind the name, fading out to the right so the
   sunset, skyline and palms show through; Art Deco stepped corners in gold. */
${t} .ep-stage .ep-callout{position:relative;margin:min(12px,1.4vh) 0 0;padding:min(16px,2vh) 44px min(16px,2vh) 84px;
  background:linear-gradient(90deg,rgba(22,10,43,.86) 0%,rgba(22,10,43,.8) 52%,rgba(22,10,43,.35) 72%,transparent 86%);
  border-top:2px solid;border-bottom:2px solid;border-image:linear-gradient(90deg,rgba(255,194,75,.9) 0%,rgba(255,194,75,.6) 55%,transparent 80%) 1}
${t} .ep-stage .ep-callout::before,${t} .ep-stage .ep-callout::after{content:"";position:absolute;width:44px;height:44px;pointer-events:none;
  background:
    linear-gradient(var(--nc-gold),var(--nc-gold)) 0 0/44px 3px no-repeat,
    linear-gradient(var(--nc-gold),var(--nc-gold)) 0 0/3px 44px no-repeat,
    linear-gradient(var(--nc-gold),var(--nc-gold)) 10px 10px/24px 2px no-repeat,
    linear-gradient(var(--nc-gold),var(--nc-gold)) 10px 10px/2px 24px no-repeat,
    linear-gradient(var(--nc-gold),var(--nc-gold)) 20px 20px/8px 2px no-repeat,
    linear-gradient(var(--nc-gold),var(--nc-gold)) 20px 20px/2px 8px no-repeat}
${t} .ep-stage .ep-callout::before{top:12px;left:36px}
${t} .ep-stage .ep-callout::after{bottom:12px;left:36px;transform:scaleY(-1)}

/* "Now calling" as a neon script sign. */
${t} .ep-stage .ep-now{font-family:var(--script);font-weight:400;font-size:clamp(22px,3.6vh,30px);letter-spacing:.02em;text-transform:none;
  color:#fff;text-shadow:0 0 6px var(--nc-aqua),0 0 16px var(--nc-aqua)}
${t} .ep-stage .ep-now::after{background:var(--nc-aqua);box-shadow:0 0 8px var(--nc-aqua)}

/* The name: tall bold letters with a hot-pink neon glow. */
${t} .ep-stage .ep-name{font-family:var(--tall);font-weight:400;font-variation-settings:normal;letter-spacing:.02em;line-height:1.02;
  text-transform:uppercase;font-size:clamp(50px,min(11vw,19vh),186px);color:#fff;
  text-shadow:0 3px 0 rgba(22,10,43,.7),0 0 4px #fff,0 0 14px var(--nc-pink),0 0 34px var(--nc-pink),0 0 60px rgba(255,79,163,.6)}
${t} .ep-stage .ep-name.is-long{font-size:clamp(40px,min(7.8vw,13vh),128px)}
${t} .ep-stage .ep-name.is-xlong{font-size:clamp(32px,min(5.6vw,9.5vh),94px)}
${t} .ep-stage .ep-name .ep-waiting{font-family:var(--script);text-transform:none;font-style:normal;letter-spacing:0;
  text-shadow:0 0 8px var(--nc-aqua),0 0 18px var(--nc-aqua)}

/* "Then …": a text message notification, like on a phone. */
${t} .ep-stage .ep-then{align-self:flex-start;gap:4px 14px;padding:8px 18px 10px 14px;border-radius:18px;
  background:rgba(255,255,255,.95);color:#1c1230;box-shadow:0 8px 22px rgba(0,0,0,.4)}
${t} .ep-stage .ep-then .ep-label{font-family:var(--tall);font-size:17px;letter-spacing:.12em;color:#fff;
  background:linear-gradient(135deg,var(--nc-pink),#ff8a3d);padding:2px 10px;border-radius:999px}
${t} .ep-stage .ep-then b{font-family:var(--tall);font-style:normal;font-weight:400;letter-spacing:.03em;text-transform:uppercase;color:#1c1230;
  font-size:clamp(20px,4.2vh,32px)}

/* No big number here: the sunset takes that space. */
${t} .ep-stage .ep-ghost{display:none}

/* The Pick button: a neon-tube sign. */
${t} .ep-stage .ep-coin text{font-family:var(--tall);font-size:19px;letter-spacing:.2em;filter:drop-shadow(0 0 4px rgba(255,194,75,.8))}
${t} .ep-stage .ep-pick{background:radial-gradient(circle at 50% 40%,#2c1450,var(--nc-night) 75%);border:4px solid #fff;
  box-shadow:0 0 0 2px var(--nc-pink),0 0 18px 4px var(--nc-pink),inset 0 0 18px rgba(255,79,163,.6),0 0 0 9px rgba(22,10,43,.7),0 0 0 11px var(--nc-aqua),0 0 22px 10px rgba(63,240,216,.35)}
${t} .ep-stage .ep-pick:hover:not(:disabled){background:radial-gradient(circle at 50% 40%,#3d1c6b,var(--nc-night) 75%)}
${t} .ep-stage .ep-pick .ep-pick-word{font-family:var(--script);font-style:normal;font-weight:400;letter-spacing:0;line-height:1.1;
  font-size:calc(var(--coin-size) * .17);color:#fff;text-shadow:0 0 6px var(--nc-pink),0 0 16px var(--nc-pink)}
${t} .ep-stage .ep-pick .ep-pick-key{font-family:var(--tall);letter-spacing:.2em;text-transform:uppercase;border-top-color:var(--nc-aqua);color:var(--nc-aqua)}

/* The tally: neon pills on a dark glass strip (it sits over the ocean). */
${t} .ep-stage .ep-tally{background:linear-gradient(180deg,transparent,rgba(14,12,51,.35))}
${t} .ep-stage .ep-count{font-family:var(--tall);letter-spacing:.12em}
${t} .ep-stage .ep-count b{font-family:var(--tall);font-weight:400;color:#fff;text-shadow:0 0 10px var(--nc-pink),0 0 22px var(--nc-pink)}
${t} .ep-stage .ep-count.is-right b{text-shadow:0 0 10px var(--nc-aqua),0 0 22px var(--nc-aqua)}
${t} .ep-stage .ep-marks{padding:6px 10px;border-radius:999px;background:rgba(22,10,43,.75);align-items:center;height:min(44px,5.6vh)}
${t} .ep-stage .ep-marks i{height:60%;border:0;border-radius:999px;background:rgba(255,255,255,.14)}
${t} .ep-stage .ep-marks i.is-done{background:var(--nc-pink);box-shadow:0 0 8px var(--nc-pink)}
${t} .ep-stage .ep-marks i.is-now{height:85%;background:var(--nc-aqua);box-shadow:0 0 12px var(--nc-aqua)}
${t} .ep-stage .ep-switch{font-family:var(--tall);letter-spacing:.1em;background:rgba(22,10,43,.75)}
${t} .ep-stage .ep-switch b{color:var(--nc-gold)}

/* Welcome page and empty states: on a glass card. */
${t} .ep-stage .ep-welcome,${t} .ep-stage .ep-empty{align-self:flex-start;margin:min(16px,2vh) 48px min(18vh,140px);padding:min(28px,3vh) 40px;
  border-radius:8px;background:var(--nc-glass);border:2px solid rgba(255,194,75,.8)}
${t} .ep-stage .ep-welcome h2,${t} .ep-stage .ep-empty h2{font-family:var(--tall);font-weight:400;font-variation-settings:normal;letter-spacing:.02em;
  text-transform:uppercase;text-shadow:0 0 10px var(--nc-pink),0 0 28px var(--nc-pink)}
${t} .ep-stage .ep-welcome h2 i,${t} .ep-stage .ep-empty h2 i{font-family:var(--script);font-style:normal;font-weight:400;text-transform:none;
  color:#fff;text-shadow:0 0 8px var(--nc-aqua),0 0 22px var(--nc-aqua)}
${t} .ep-stage .ep-welcome p.ep-label{color:var(--nc-gold)}

/* Buttons: neon pills. */
${t} .ep-btn{font-family:var(--tall);font-weight:400;letter-spacing:.08em;text-transform:uppercase;font-size:19px}
${t} .ep-stage .ep-btn.is-primary{background:var(--nc-pink);border-color:var(--nc-pink);color:#fff;box-shadow:0 0 16px var(--nc-pink)}

/* ═══════════ OCEAN DRIVE BY DAY (Classes screen) ═══════════ */
${t} .ep-paper{
  --fg:var(--nc-plum); --bg:#fff6f2; --accent:var(--nc-deeppink); --line:rgba(58,15,63,.3); --focus:var(--nc-teal);
  background:
    repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 2px,transparent 2px 46px),
    linear-gradient(180deg,#ffd6e5 0%,#ffe9d6 45%,#d4f5ec 100%);
}
${t} .ep-paper .ep-mark{color:var(--nc-teal)}
${t} .ep-paper .ep-mark i{color:var(--nc-deeppink)}
${t} .ep-paper .ep-tabs{background:#fff}
${t} .ep-paper h2.ep-big{font-family:var(--tall);font-weight:400;font-size:clamp(36px,4.5vw,56px);letter-spacing:.03em;text-transform:uppercase}
${t} .ep-paper h2.ep-big i{font-family:var(--script);font-style:normal;font-weight:400;text-transform:none;color:var(--nc-deeppink)}

/* Each section is a stepped Art Deco sign: a rounded top, pastel stripes on
   the heading, and a double border. */
${t} .ep-paper .ep-panel,${t} .ep-classlist{background:#fff;border:3px solid var(--nc-plum);border-radius:22px 22px 6px 6px;
  box-shadow:0 0 0 5px #fff,0 0 0 7px rgba(58,15,63,.35),0 14px 30px rgba(58,15,63,.15)}
${t} .ep-paper .ep-panel{padding:0 22px 22px}
${t} .ep-paper .ep-panel > h2,${t} .ep-paper .ep-panel > h3{margin:0 -22px 6px;padding:10px 22px 8px;border-radius:19px 19px 0 0;
  font-family:var(--tall);font-weight:400;font-size:26px;letter-spacing:.08em;text-transform:uppercase;text-align:center;color:var(--nc-plum);
  background:linear-gradient(180deg,#ffd6e5 0 50%,#c9f2e6 50% 100%) 0 0/100% 100%;
  border-bottom:3px solid var(--nc-plum)}
${t} .ep-classlist{padding:10px}
${t} .ep-classlist b{font-family:var(--tall);font-weight:400;font-size:24px;letter-spacing:.04em;text-transform:uppercase}
${t} .ep-classlist button{border-radius:12px}
${t} .ep-classlist button[aria-current]{background:var(--nc-deeppink);color:#fff}
${t} .ep-classlist button[aria-current] span{color:#fff}
${t} .ep-addclass{font-family:var(--tall);font-weight:400;letter-spacing:.08em;text-transform:uppercase;border-color:var(--nc-plum);background:#fff}
${t} .ep-addclass[aria-current]{border-style:solid;background:var(--nc-teal);border-color:var(--nc-teal);color:#fff}
${t} .ep-paper .ep-input{border-color:var(--nc-plum)}
${t} .ep-paper .ep-input.is-title{font-family:var(--tall);font-style:normal;font-size:36px;letter-spacing:.03em;text-transform:uppercase}
${t} .ep-paper .ep-lined{background:linear-gradient(90deg,transparent 40px,#ff4fa3 40px,#ff4fa3 42px,transparent 42px),
  repeating-linear-gradient(#fff 0 39px,rgba(0,121,107,.25) 39px 40px);background-color:#fff;background-attachment:local;box-shadow:0 0 0 2.5px var(--nc-plum)}
${t} .ep-paper .ep-students .ep-student-name,${t} .ep-paper .ep-students .ep-input{font-family:var(--tall);font-size:24px;letter-spacing:.03em}
${t} .ep-paper .ep-btn{background:#fff;border-color:var(--nc-plum)}
${t} .ep-paper .ep-btn.is-primary{background:var(--nc-deeppink);border-color:var(--nc-deeppink);color:#fff}
${t} .ep-paper .ep-btn.is-danger{border-color:#9b1b30;color:#9b1b30}
${t} .ep-paper .ep-btn.is-danger.is-solid{background:#9b1b30;color:#fff}

/* The Look menu. */
${t} .ep-choices legend{font-family:var(--tall);letter-spacing:.14em}
${t} .ep-choice span{font-family:var(--tall);font-weight:400;letter-spacing:.06em;text-transform:uppercase;font-size:17px}
`;
