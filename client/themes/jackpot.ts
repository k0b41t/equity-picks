// client/themes/jackpot.ts — "Jackpot!": the grand finale of a game show,
// next door to a fireworks factory. The loud theme: every pick feels like
// somebody just won a car.
//
// THE PICK STAGE: the teacher's own cartoon stage image (made in Midjourney):
// a dark curtain on the left, marquee-bulb arches and fireworks in the
// middle, an empty round platform on the right, a dark floor at the bottom.
// It lives in backgrounds/jackpot.webp (1920x1080, about 290 KB). Over it:
//   - two spotlight beams slowly sweeping across the stage;
//   - the name on a marquee sign framed by light bulbs that chase around it;
//   - "then …" on a contestant podium nameplate;
//   - the Pick button as a big red game-show buzzer on a spinning prize wheel;
//   - the tally as a strand of marquee bulbs, lit in party colors;
//   - on every pick: three fireworks, falling confetti and a gold shock ring
//     from the buzzer (the "burst" layer, see Picker.tsx), about 2 seconds.
// THE CLASSES PAPER (backstage): a dark sunburst wall, the sections as
// contestant entry cards, and the classes as prize tiles.
//
// FONTS (SIL Open Font License, files and licenses in fonts/):
//   Bungee     — the name, buttons and headings (blocky marquee letters)
//   Lilita One — labels and smaller text (round and friendly)
// A browser only downloads these (and the image) while this theme is in use.
//
// COLORS (contrast checked):
//   cream #fff3c4 name on the navy sign #0b0a2e (16:1)
//   white on buzzer red #c4001f (6.4:1) · navy #0b0a2e on gold #ffc93c (12:1)
//   navy ink on the white entry cards (18:1)
// SAFETY: nothing flashes. The bulbs slide (they don't blink), the beams and
// wheel turn slowly, and every pick effect fades once in about 2 seconds.
// "Reduce motion" stops all of it.
import { themeScope } from "./scope";

const t = themeScope("jackpot");

// One light bulb, drawn as a soft glowing dot. "lit" is a bright bulb, "dim"
// an unlit one. Each is placed at the middle of a 40px tile.
const LIT = "radial-gradient(circle at 10px 50%,#fffbe6 0 3px,#ffc93c 4px 5px,rgba(255,201,60,.35) 6px,transparent 9px)";
const DIM = "radial-gradient(circle at 30px 50%,#7a4b1e 0 4px,transparent 5px)";
const LIT_V = "radial-gradient(circle at 50% 10px,#fffbe6 0 3px,#ffc93c 4px 5px,rgba(255,201,60,.35) 6px,transparent 9px)";
const DIM_V = "radial-gradient(circle at 50% 30px,#7a4b1e 0 4px,transparent 5px)";

export const JACKPOT_CSS = String.raw`
@font-face{font-family:"Bungee";src:url(/fonts/bungee.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Lilita One";src:url(/fonts/lilita-one.woff2) format("woff2");font-weight:400;font-display:swap}

${t}{
  --page:#0b0a2e;
  --jp-navy:#0b0a2e; --jp-pink:#ff2e93; --jp-blue:#2d7bff; --jp-gold:#ffc93c; --jp-orange:#ff7a1a; --jp-cream:#fff3c4; --jp-red:#c4001f;
  --marquee:"Bungee",Impact,sans-serif; --fun:"Lilita One","Arial Rounded MT Bold",sans-serif;
}

/* ═══════════ THE STAGE (Pick screen, welcome page) ═══════════ */
${t} .ep-stage{
  --fg:#fff; --bg:var(--jp-navy); --accent:var(--jp-gold);
  --line:rgba(255,255,255,.4); --focus:var(--jp-gold);
  --hi:var(--jp-gold); --mark-done:var(--jp-pink); --mark-now:var(--jp-cream);
  --ring:#fff; --coin:var(--jp-red); --on-coin:#fff;
  --stage-bg:
    url(/backgrounds/jackpot.webp) 60% 100%/cover no-repeat,
    radial-gradient(80% 70% at 62% 40%,#5a1a7a 0%,#1c0f4a 55%,#0b0a2e 100%);
}

/* Two spotlight beams sweeping slowly across the stage (one from each top
   corner). They sit behind everything and only lighten what's under them. */
${t} .ep-stage::before,${t} .ep-stage::after{content:"";position:absolute;width:70vh;height:140vh;z-index:-1;pointer-events:none;
  inset:auto;top:-12vh;opacity:1;mix-blend-mode:screen;transform-origin:50% 0;
  background:conic-gradient(from 168deg at 50% 0,transparent 0deg,rgba(255,240,200,.07) 6deg,rgba(255,240,200,.16) 12deg,rgba(255,240,200,.07) 18deg,transparent 24deg)}
${t} .ep-stage::before{left:18vw;animation:jp-sweep 11s ease-in-out infinite alternate}
${t} .ep-stage::after{right:4vw;animation:jp-sweep 13s ease-in-out -5s infinite alternate-reverse}
@keyframes jp-sweep{from{transform:rotate(-24deg)}to{transform:rotate(22deg)}}

/* Header. */
${t} .ep-mark{font-family:var(--marquee);font-weight:400;font-style:normal;font-size:24px;letter-spacing:.02em;font-variation-settings:normal}
${t} .ep-mark i{font-style:normal;color:var(--jp-gold);text-shadow:2px 2px 0 var(--jp-pink)}
${t} .ep-mark span{color:var(--jp-pink)}
${t} .ep-tabs{border:3px solid var(--jp-navy);background:#fff;box-shadow:4px 4px 0 var(--jp-navy)}
${t} .ep-tabs button{font-family:var(--marquee);font-size:15px;letter-spacing:.06em;color:var(--jp-navy)}
${t} .ep-tabs button[aria-current]{background:var(--jp-pink);color:#fff}
${t} .ep-who,${t} .ep-linkbtn{font-family:var(--fun);font-size:18px}
${t} .ep-stage .ep-who{background:rgba(11,10,46,.75);padding:4px 12px;border-radius:999px}
${t} .ep-iconbtn{background:#fff;color:var(--jp-navy);border:3px solid var(--jp-navy);box-shadow:3px 3px 0 var(--jp-navy)}

/* Class line. */
${t} .ep-stage .ep-classpick select{font-family:var(--marquee);font-style:normal;font-weight:400;font-size:clamp(22px,4.4vh,36px);letter-spacing:.02em;
  border-bottom:4px solid var(--jp-pink);text-shadow:2px 2px 0 var(--jp-navy)}
${t} .ep-stage .ep-classpick::after{color:var(--jp-gold)}
${t} .ep-label,${t} .ep-meta{font-family:var(--fun);font-weight:400;letter-spacing:.1em}
${t} .ep-stage .ep-meta{color:var(--jp-gold);text-shadow:2px 2px 0 var(--jp-navy)}
${t} .ep-stage .ep-ghost{display:none}

/* "Now calling": a tilted pink sticker. */
${t} .ep-stage .ep-now{align-self:flex-start;color:#fff;background:var(--jp-pink);padding:4px 14px 3px;border:3px solid var(--jp-navy);border-radius:8px;
  transform:rotate(-3deg);box-shadow:4px 4px 0 var(--jp-navy);font-size:18px;letter-spacing:.14em;margin-bottom:min(10px,1.2vh)}
${t} .ep-stage .ep-now::after{display:none}

/* The name: on a marquee sign framed by bulbs that chase clockwise. The
   bulbs are four strips of dots (top, bottom, left, right) whose positions
   slide one bulb along every 3 seconds — they move, they never blink. */
${t} .ep-stage .ep-name{align-self:flex-start;max-width:min(100%,64vw);padding:min(30px,3.6vh) 46px;border:4px solid var(--jp-pink);border-radius:18px;
  font-family:var(--marquee);font-weight:400;font-variation-settings:normal;letter-spacing:.01em;line-height:1.08;color:var(--jp-cream);
  font-size:clamp(36px,min(7vw,12.5vh),118px);text-shadow:3px 3px 0 var(--jp-pink),6px 6px 0 var(--jp-blue);overflow-wrap:anywhere;
  background-image:${LIT},${DIM},${LIT},${DIM},${LIT_V},${DIM_V},${LIT_V},${DIM_V},linear-gradient(rgba(11,10,46,.9),rgba(11,10,46,.9));
  background-size:40px 22px,40px 22px,40px 22px,40px 22px,22px 40px,22px 40px,22px 40px,22px 40px,100% 100%;
  background-repeat:repeat-x,repeat-x,repeat-x,repeat-x,repeat-y,repeat-y,repeat-y,repeat-y,no-repeat;
  background-position:0 2px,0 2px,0 calc(100% - 2px),0 calc(100% - 2px),2px 0,2px 0,calc(100% - 2px) 0,calc(100% - 2px) 0,0 0;
  box-shadow:0 0 0 4px var(--jp-navy),8px 8px 0 4px var(--jp-navy),0 0 40px rgba(255,46,147,.45);
  animation:jp-chase 3s linear infinite}
@keyframes jp-chase{to{background-position:40px 2px,40px 2px,-40px calc(100% - 2px),-40px calc(100% - 2px),2px -40px,2px -40px,calc(100% - 2px) 40px,calc(100% - 2px) 40px,0 0}}
${t} .ep-stage .ep-name.is-long{font-size:clamp(30px,min(5vw,9vh),84px)}
${t} .ep-stage .ep-name.is-xlong{font-size:clamp(24px,min(3.6vw,6.6vh),60px)}
${t} .ep-stage .ep-name .ep-waiting{font-family:var(--fun);font-style:normal;font-weight:400;font-size:clamp(30px,min(5vw,8vh),72px);letter-spacing:.02em;
  text-shadow:3px 3px 0 var(--jp-pink)}

/* "Then …": a contestant podium nameplate. */
${t} .ep-stage .ep-then{align-self:flex-start;margin-top:min(22px,2.6vh);padding:6px 20px 8px;background:linear-gradient(180deg,#4a90ff,#1d4fc4);
  border:3px solid var(--jp-navy);border-radius:10px;box-shadow:inset 0 0 0 3px var(--jp-gold),5px 5px 0 var(--jp-navy)}
${t} .ep-stage .ep-then .ep-label{color:var(--jp-gold);font-size:18px}
${t} .ep-stage .ep-then b{font-family:var(--marquee);font-style:normal;font-weight:400;font-size:clamp(18px,3.4vh,28px);color:#fff;text-shadow:2px 2px 0 var(--jp-navy)}

/* The Pick button: a big red buzzer on a gold base, sitting on a prize
   wheel whose wedges turn slowly behind the motto. */
${t} .ep-stage .ep-coin::before{content:"";position:absolute;inset:4%;border-radius:50%;border:4px solid var(--jp-navy);
  background:repeating-conic-gradient(var(--jp-pink) 0 22.5deg,var(--jp-gold) 22.5deg 45deg,var(--jp-blue) 45deg 67.5deg,var(--jp-orange) 67.5deg 90deg);
  box-shadow:0 0 0 4px var(--jp-gold),0 0 0 8px var(--jp-navy),0 0 36px 8px rgba(255,46,147,.45);animation:jp-wheel 40s linear infinite reverse}
@keyframes jp-wheel{to{transform:rotate(360deg)}}
${t} .ep-stage .ep-coin text{font-family:var(--fun);font-size:17px;letter-spacing:.16em;fill:#fff;stroke:var(--jp-navy);stroke-width:5px;paint-order:stroke;stroke-linejoin:round}
${t} .ep-stage .ep-pick{width:calc(var(--coin-size) * .54);height:calc(var(--coin-size) * .54);border:0;background:radial-gradient(circle at 38% 30%,#ffb3bf 0 7%,#ff3355 24%,#d1001f 58%,#80001a 100%);
  box-shadow:inset 0 -10px 18px rgba(0,0,0,.35),inset 0 6px 10px rgba(255,255,255,.25),
    0 0 0 4px var(--jp-navy),0 0 0 10px var(--jp-gold),0 0 0 13px var(--jp-navy),0 6px 0 13px #a8740d,0 6px 0 16px var(--jp-navy)}
${t} .ep-stage .ep-pick:hover:not(:disabled){background:radial-gradient(circle at 38% 30%,#ffc6cf 0 7%,#ff4d6a 24%,#e0002a 58%,#8f001d 100%)}
${t} .ep-stage .ep-pick .ep-pick-word{font-family:var(--marquee);font-style:normal;font-weight:400;font-size:calc(var(--coin-size) * .13);letter-spacing:.02em;
  color:#fff;text-shadow:3px 3px 0 var(--jp-navy)}
${t} .ep-stage .ep-pick .ep-pick-key{font-family:var(--fun);font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:#fff;border-top:2px solid rgba(255,255,255,.7)}

/* The tally: a strand of marquee bulbs on a wire. Called students' bulbs
   light up in party colors, the current one glows cream. */
${t} .ep-stage .ep-tally{background:linear-gradient(180deg,transparent,rgba(11,10,46,.7) 45%)}
${t} .ep-stage .ep-count{font-family:var(--fun);letter-spacing:.1em;text-shadow:2px 2px 0 var(--jp-navy)}
${t} .ep-stage .ep-count b{font-family:var(--marquee);font-weight:400;color:var(--jp-gold);text-shadow:3px 3px 0 var(--jp-pink)}
${t} .ep-stage .ep-marks{min-width:0;align-items:center;justify-content:space-between;gap:min(4px,.35vw);
  background:linear-gradient(#0b0a2e,#0b0a2e) 0 50%/100% 3px no-repeat}
/* Big classes (40+): pack the bulbs tighter so each stays a visible dot. */
${t} .ep-stage .ep-marks:has(> i:nth-child(40)){gap:1px}
/* Each bulb is a circle up to 26px wide that shrinks (staying round) when a
   big class needs more bulbs than fit. */
${t} .ep-stage .ep-marks i{flex:0 1 auto;min-width:3px;width:min(26px,3.4vh);height:auto;aspect-ratio:1;border-radius:50%;border:2px solid var(--jp-navy);
  background:radial-gradient(circle at 35% 30%,#5a4a8a,#2a2050)}
${t} .ep-stage .ep-marks i.is-done{border-color:var(--jp-navy);background:radial-gradient(circle at 35% 30%,#fff 0 12%,var(--jp-pink) 45%);box-shadow:0 0 10px rgba(255,46,147,.7)}
${t} .ep-stage .ep-marks i.is-done:nth-child(4n+2){background:radial-gradient(circle at 35% 30%,#fff 0 12%,var(--jp-gold) 45%);box-shadow:0 0 10px rgba(255,201,60,.7)}
${t} .ep-stage .ep-marks i.is-done:nth-child(4n+3){background:radial-gradient(circle at 35% 30%,#fff 0 12%,var(--jp-blue) 45%);box-shadow:0 0 10px rgba(45,123,255,.7)}
${t} .ep-stage .ep-marks i.is-done:nth-child(4n){background:radial-gradient(circle at 35% 30%,#fff 0 12%,var(--jp-orange) 45%);box-shadow:0 0 10px rgba(255,122,26,.7)}
${t} .ep-stage .ep-marks i.is-now{height:auto;transform:scale(1.25);background:radial-gradient(circle at 35% 30%,#fff 0 20%,var(--jp-cream) 55%);
  box-shadow:0 0 16px 4px rgba(255,243,196,.85)}
${t} .ep-stage .ep-switch{font-family:var(--fun);background:rgba(11,10,46,.8);border:3px solid var(--jp-navy)}

/* ── On every pick: the burst layer (see Picker.tsx). Pieces 1–3 are
   fireworks, 4–5 are confetti, 6 is a gold shock ring from the buzzer. ── */
${t} .ep-stage .ep-burst{display:block}
${t} .ep-burst > i:nth-child(-n+3){width:36vh;height:36vh;border-radius:50%;opacity:0;
  -webkit-mask:radial-gradient(circle,transparent 18%,#000 20% 64%,transparent 70%);mask:radial-gradient(circle,transparent 18%,#000 20% 64%,transparent 70%);
  animation:jp-boom 1.7s cubic-bezier(.15,.8,.3,1) forwards}
${t} .ep-burst > i:nth-child(1){left:46vw;top:4vh;background:repeating-conic-gradient(var(--jp-pink) 0 4deg,transparent 4deg 14deg)}
${t} .ep-burst > i:nth-child(2){left:64vw;top:12vh;width:28vh;height:28vh;background:repeating-conic-gradient(var(--jp-gold) 0 3deg,transparent 3deg 12deg);animation-delay:.25s}
${t} .ep-burst > i:nth-child(3){left:30vw;top:8vh;width:24vh;height:24vh;background:repeating-conic-gradient(#5fd0ff 0 4deg,transparent 4deg 13deg);animation-delay:.5s}
@keyframes jp-boom{0%{opacity:1;transform:scale(.1)}55%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.15)}}
${t} .ep-burst > i:nth-child(4),${t} .ep-burst > i:nth-child(5){left:-20%;right:-20%;top:-50vh;height:110vh;opacity:0;animation:jp-confetti 2.2s ease-in forwards}
${t} .ep-burst > i:nth-child(4){background-image:
    radial-gradient(circle,var(--jp-pink) 0 4px,transparent 5px),radial-gradient(circle,var(--jp-gold) 0 4px,transparent 5px),
    radial-gradient(circle,#fff 0 3px,transparent 4px);
  background-size:97px 131px,113px 89px,71px 107px;background-position:0 0,40px 30px,20px 60px}
${t} .ep-burst > i:nth-child(5){animation-delay:.2s;animation-name:jp-confetti-2;background-image:
    radial-gradient(circle,var(--jp-orange) 0 5px,transparent 6px),radial-gradient(circle,#5fd0ff 0 4px,transparent 5px),radial-gradient(circle,var(--jp-pink) 0 3px,transparent 4px);
  background-size:149px 103px,83px 157px,61px 79px;background-position:30px 10px,0 50px,10px 0}
@keyframes jp-confetti-2{0%{opacity:0;transform:translateY(0) rotate(11deg)}15%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translateY(58vh) rotate(4deg)}}
/* The confetti layers are tilted (and turn a little as they fall) so the
   repeating dots don't line up into a visible grid. */
@keyframes jp-confetti{0%{opacity:0;transform:translateY(0) rotate(-14deg)}15%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translateY(62vh) rotate(-6deg)}}
${t} .ep-burst > i:nth-child(6){--cs:min(250px,36vh,40vw);width:var(--cs);height:var(--cs);right:calc(56px);top:52%;margin-top:calc(var(--cs) / -2);
  border-radius:50%;border:6px solid var(--jp-gold);opacity:0;animation:jp-ring 1s ease-out forwards}
@keyframes jp-ring{0%{opacity:.9;transform:scale(.6)}100%{opacity:0;transform:scale(2.2)}}

/* Welcome page and empty states: on a navy sign over the curtain. */
${t} .ep-stage .ep-welcome,${t} .ep-stage .ep-empty{max-width:60vw;background:rgba(11,10,46,.82);border:4px solid var(--jp-pink);border-radius:18px;
  box-shadow:0 0 0 4px var(--jp-navy),8px 8px 0 4px var(--jp-navy);padding:min(30px,3.6vh) 40px;
  /* A sign sized to its words, centered top to bottom (not a full-height box). */
  flex:none;align-self:flex-start;margin:auto 0 auto min(48px,3vw)}
${t} .ep-stage .ep-welcome h2,${t} .ep-stage .ep-empty h2{font-family:var(--marquee);font-weight:400;font-variation-settings:normal;letter-spacing:.01em;
  line-height:1.05;font-size:clamp(34px,min(5.4vw,10vh),84px);text-shadow:3px 3px 0 var(--jp-pink),6px 6px 0 var(--jp-blue)}
${t} .ep-stage .ep-welcome h2 i,${t} .ep-stage .ep-empty h2 i{font-style:normal;font-weight:400;color:var(--jp-gold)}
${t} .ep-stage .ep-welcome p{font-family:var(--fun);font-size:clamp(18px,3vh,24px)}
${t} .ep-stage .ep-welcome p.ep-label{color:var(--jp-gold)}

/* Buttons: chunky, outlined, with a hard shadow. */
${t} .ep-btn{font-family:var(--marquee);font-weight:400;font-size:15px;letter-spacing:.05em;border-radius:10px;border:3px solid var(--jp-navy);
  box-shadow:4px 4px 0 var(--jp-navy)}
${t} .ep-btn:active:not(:disabled){transform:translate(2px,2px);box-shadow:2px 2px 0 var(--jp-navy)}
${t} .ep-stage .ep-btn{background:#fff;color:var(--jp-navy)}
${t} .ep-btn.is-primary{background:var(--jp-pink);border-color:var(--jp-navy);color:#fff}

/* ═══════════ BACKSTAGE (Classes screen) ═══════════ */
${t} .ep-paper{
  --fg:#fff; --bg:#1a1240; --accent:var(--jp-gold); --line:rgba(255,255,255,.4); --focus:var(--jp-gold);
  background:
    radial-gradient(70% 60% at 50% 0%,rgba(255,46,147,.35),transparent 70%),
    repeating-conic-gradient(from 0deg at 50% -10%,#2a1c66 0 5deg,#1a1240 5deg 10deg);
  background-color:#1a1240;
}
${t} .ep-paper h2.ep-big{font-family:var(--marquee);font-weight:400;font-size:clamp(30px,3.6vw,46px);letter-spacing:.01em;text-shadow:3px 3px 0 var(--jp-pink)}
${t} .ep-paper h2.ep-big i{font-style:normal;font-weight:400;color:var(--jp-gold)}

/* Each section: a contestant entry card. */
${t} .ep-paper .ep-panel{--fg:var(--jp-navy);color:var(--jp-navy);background:#fff;border:4px solid var(--jp-navy);border-radius:16px;
  box-shadow:8px 8px 0 var(--jp-pink);padding:0 24px 24px;overflow:hidden}
${t} .ep-paper .ep-panel > h2,${t} .ep-paper .ep-panel > h3{margin:0 -24px 12px;padding:12px 24px 10px;background:var(--jp-blue);color:#fff;
  border-bottom:4px solid var(--jp-navy);font-family:var(--marquee);font-weight:400;font-size:22px;letter-spacing:.04em;text-shadow:2px 2px 0 var(--jp-navy)}

/* The class list: prize tiles. The open class glows gold. */
${t} .ep-classlist{border:0;display:flex;flex-direction:column;gap:12px}
${t} .ep-classlist button{border:4px solid var(--jp-navy);border-radius:14px;color:#fff;background:linear-gradient(180deg,#4a90ff,#1d4fc4);
  box-shadow:inset 0 0 0 3px rgba(255,255,255,.35),5px 5px 0 var(--jp-navy)}
${t} .ep-classlist b{font-family:var(--marquee);font-weight:400;font-size:18px;text-shadow:2px 2px 0 var(--jp-navy)}
${t} .ep-classlist span{font-family:var(--fun);color:#fff}
${t} .ep-classlist button[aria-current]{background:linear-gradient(180deg,#ffe07a,var(--jp-gold));color:var(--jp-navy);
  box-shadow:inset 0 0 0 3px #fff6d0,5px 5px 0 var(--jp-navy),0 0 26px rgba(255,201,60,.6)}
${t} .ep-classlist button[aria-current] b{text-shadow:none}
${t} .ep-classlist button[aria-current] span{color:var(--jp-navy)}
${t} .ep-addclass{font-family:var(--marquee);font-weight:400;letter-spacing:.04em;border:3px dashed #fff;border-radius:14px;color:#fff;background:rgba(255,255,255,.06)}
${t} .ep-addclass[aria-current]{border-style:solid;background:var(--jp-pink);border-color:var(--jp-navy);color:#fff;box-shadow:5px 5px 0 var(--jp-navy)}
${t} .ep-paper .ep-field > label{font-family:var(--fun);letter-spacing:.06em}
${t} .ep-paper .ep-hint{font-family:var(--fun);font-style:normal}
${t} .ep-paper .ep-input{border-radius:8px;border-color:var(--jp-navy)}
${t} .ep-paper .ep-input.is-title{font-family:var(--marquee);font-style:normal;font-weight:400;font-size:28px}
${t} .ep-paper .ep-lined{font-family:var(--fun);font-size:21px;border-radius:8px;border:3px solid var(--jp-navy);
  background:repeating-linear-gradient(#fff 0 39px,rgba(45,123,255,.25) 39px 40px);background-attachment:local}
${t} .ep-paper .ep-students .ep-student-name,${t} .ep-paper .ep-students .ep-input{font-family:var(--fun);font-size:22px}
${t} .ep-paper .ep-btn{background:#fff;color:var(--jp-navy)}
${t} .ep-paper .ep-btn.is-primary{background:var(--jp-pink);color:#fff}
${t} .ep-paper .ep-btn.is-danger{color:var(--jp-red);border-color:var(--jp-navy)}
${t} .ep-paper .ep-btn.is-danger.is-solid{background:var(--jp-red);color:#fff}
${t} .ep-msg{font-family:var(--fun);border-radius:10px}
${t} .ep-paper .ep-who{background:rgba(11,10,46,.6);padding:4px 12px;border-radius:999px}

/* The Look menu. */
${t} .ep-lookpanel{border-radius:14px;border:3px solid var(--jp-navy);box-shadow:6px 6px 0 var(--jp-pink)}
${t} .ep-choices legend{font-family:var(--marquee);font-weight:400}
${t} .ep-choice span{font-family:var(--fun);font-size:17px;border-radius:8px}

@media (prefers-reduced-motion:reduce){
  ${t} .ep-stage::before,${t} .ep-stage::after,${t} .ep-stage .ep-name,${t} .ep-stage .ep-coin::before{animation:none}
}
`;
