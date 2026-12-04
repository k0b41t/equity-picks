// client/themes/lucky-reels.ts — "Lucky Reels": the front of a vintage
// arcade slot machine (a student's idea). Arcade and carnival, not casino:
// no money, chips or betting anywhere.
//
// THE PICK STAGE (drawn in code, no image): red quilted cabinet paint with
// rows of marquee bulbs down both sides. Over it:
//   - the name in the machine's reel window: a chrome bezel, and every letter
//     on its own cream reel. With --ep-reveal: reels (below), a new name SPINS
//     in: each reel lands on its letter in a random order (RevealName.tsx and
//     reels.ts do the spinning);
//   - red payline arrows on both sides of the window;
//   - "Now calling" on a gold plaque, "then …" on a little paper ticket;
//   - the Pick button as the machine's lever: a red ball on a chrome arm in a
//     chrome base. While a pick is on its way, the lever is pulled down;
//   - the "called" and "to go" counts on red LED credit displays, and the
//     tally as a row of lamps, lit gold for called students.
// THE CLASSES PAPER (the game room): a loud arcade carpet; each section is a
// machine panel and each class a reel-label tile.
//
// FONTS (SIL Open Font License, files and licenses in fonts/):
//   Alfa Slab One — the reels, name and headings (new for this theme)
//   Lilita One    — labels (shared with Jackpot!)
//   VT323         — the LED counts (shared with Vaporwave)
// A browser only downloads these while a theme that uses them is in use.
//
// COLORS (contrast checked):
//   reel ink #1b0508 on cream reels #fff8e6 (18:1)
//   cream #fff1d6 on cabinet red #5a0b18 (12:1) · gold #ffcf4a labels (9:1)
//   LED red #ff4a4a on black (5.6:1)
// SAFETY: nothing blinks. The reels slide and stop within about 1.8 seconds;
// "reduce motion" shows the name with no spin.
import { themeScope } from "./scope";

const t = themeScope("lucky-reels");

// Chrome: a metal shine used on the bezel, lever and base.
const CHROME = "linear-gradient(135deg,#fdfdfd 0%,#a9adb3 28%,#f4f5f7 48%,#7d828a 72%,#e6e8eb 100%)";
const CHROME_V = "linear-gradient(90deg,#7d828a 0%,#f4f5f7 35%,#c9ccd1 60%,#6f747c 100%)";

export const LUCKY_REELS_CSS = String.raw`
@font-face{font-family:"Alfa Slab One";src:url(/fonts/alfa-slab-one.woff2) format("woff2");font-weight:400;font-display:swap}

${t}{
  /* Ask for the slot-machine name reveal (see RevealName.tsx). */
  --ep-reveal: reels;
  --page:#2a0610;
  --lr-red:#c8102e; --lr-cab:#5a0b18; --lr-cab-dark:#2a0610; --lr-gold:#ffcf4a; --lr-cream:#fff1d6; --lr-ink:#1b0508; --lr-led:#ff4a4a;
  --slab:"Alfa Slab One",Rockwell,serif; --fun:"Lilita One","Arial Rounded MT Bold",sans-serif; --led:"VT323",monospace;
}

/* ═══════════ THE MACHINE (Pick screen, welcome page) ═══════════ */
${t} .ep-stage{
  --fg:var(--lr-cream); --bg:var(--lr-cab); --accent:var(--lr-gold);
  --line:rgba(255,241,214,.35); --focus:var(--lr-gold);
  --hi:var(--lr-gold); --mark-done:var(--lr-gold); --mark-now:#fff;
  --ring:var(--lr-gold); --coin:var(--lr-red); --on-coin:#fff;
  /* Quilted red cabinet paint: a diamond pattern, a soft light from above,
     and darker edges. */
  --stage-bg:
    radial-gradient(90% 70% at 45% 30%,rgba(255,120,120,.18),transparent 70%),
    repeating-linear-gradient(45deg,rgba(0,0,0,.16) 0 2px,transparent 2px 46px),
    repeating-linear-gradient(-45deg,rgba(0,0,0,.16) 0 2px,transparent 2px 46px),
    radial-gradient(120% 100% at 50% 40%,#7a1022 0%,var(--lr-cab) 55%,var(--lr-cab-dark) 100%);
}
/* Marquee bulbs down both sides of the cabinet (they glow, they don't blink). */
${t} .ep-stage::before{content:"";position:absolute;inset:0 12px;z-index:-1;pointer-events:none;
  background:
    radial-gradient(circle,#fffbe6 0 4px,#ffcf4a 5px 6px,rgba(255,207,74,.35) 7px,transparent 11px) 0 0/22px 34px repeat-y,
    radial-gradient(circle,#fffbe6 0 4px,#ffcf4a 5px 6px,rgba(255,207,74,.35) 7px,transparent 11px) 100% 17px/22px 34px repeat-y}
${t} .ep-stage::after{opacity:1;mix-blend-mode:normal;background:radial-gradient(130% 110% at 50% 40%,transparent 60%,rgba(20,0,5,.55) 100%)}

/* Header. */
${t} .ep-mark{font-family:var(--slab);font-weight:400;font-style:normal;font-size:26px;letter-spacing:.01em;font-variation-settings:normal}
${t} .ep-mark i{font-style:normal;color:var(--lr-gold);text-shadow:2px 2px 0 var(--lr-ink)}
${t} .ep-mark span{color:var(--lr-gold)}
${t} .ep-tabs{border:3px solid var(--lr-ink);background:var(--lr-cream)}
${t} .ep-tabs button{font-family:var(--fun);font-size:18px;letter-spacing:.06em;color:var(--lr-ink)}
${t} .ep-tabs button[aria-current]{background:var(--lr-red);color:#fff}
${t} .ep-who,${t} .ep-linkbtn{font-family:var(--fun);font-size:18px}
${t} .ep-stage .ep-who{background:rgba(27,5,8,.6);padding:4px 12px;border-radius:999px}
${t} .ep-iconbtn{background:var(--lr-cream);color:var(--lr-ink);border:3px solid var(--lr-ink)}

/* Class line. */
${t} .ep-stage .ep-classpick select{font-family:var(--slab);font-style:normal;font-weight:400;font-size:clamp(22px,4.4vh,36px);
  border-bottom:4px solid var(--lr-gold);text-shadow:2px 2px 0 var(--lr-ink)}
${t} .ep-stage .ep-classpick::after{color:var(--lr-gold)}
${t} .ep-label,${t} .ep-meta{font-family:var(--fun);font-weight:400;letter-spacing:.1em}
${t} .ep-stage .ep-meta{color:var(--lr-gold);text-shadow:2px 2px 0 var(--lr-ink)}
${t} .ep-stage .ep-ghost{display:none}

/* "Now calling": a gold plaque with red lettering. */
${t} .ep-stage .ep-now{align-self:flex-start;color:var(--lr-red);background:linear-gradient(180deg,#ffe48a,#e0a623);padding:4px 16px 3px;
  border:3px solid var(--lr-ink);border-radius:8px;box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 4px 0 var(--lr-ink);font-size:18px;letter-spacing:.16em;
  margin-bottom:min(12px,1.4vh)}
${t} .ep-stage .ep-now::after{display:none}

/* The reel window: a chrome bezel around a dark window, red payline arrows
   pointing in from both sides, and each letter on its own cream reel. */
${t} .ep-stage .ep-name{position:relative;align-self:flex-start;max-width:min(100%,64vw);padding:min(18px,2.2vh) 34px;
  border:8px solid transparent;border-radius:20px;background:linear-gradient(#1b0508,#1b0508) padding-box,${CHROME} border-box;
  box-shadow:0 0 0 3px var(--lr-ink),0 12px 0 3px rgba(0,0,0,.45),inset 0 0 24px rgba(0,0,0,.8);
  font-family:var(--slab);font-weight:400;font-variation-settings:normal;letter-spacing:0;line-height:1.3;color:var(--lr-cream);
  font-size:clamp(34px,min(6.2vw,11vh),104px);text-shadow:none;overflow-wrap:normal}
${t} .ep-stage .ep-name::before,${t} .ep-stage .ep-name::after{content:"";position:absolute;top:50%;width:22px;height:30px;margin-top:-15px;
  background:var(--lr-red);filter:drop-shadow(0 0 6px rgba(255,40,60,.7))}
${t} .ep-stage .ep-name::before{left:-34px;clip-path:polygon(0 0,100% 50%,0 100%)}
${t} .ep-stage .ep-name::after{right:-34px;clip-path:polygon(100% 0,0 50%,100% 100%)}
${t} .ep-stage .ep-name.is-long{font-size:clamp(28px,min(4.5vw,8vh),76px)}
${t} .ep-stage .ep-name.is-xlong{font-size:clamp(22px,min(3.3vw,6vh),56px)}
${t} .ep-stage .ep-name .ep-waiting{font-family:var(--fun);font-style:normal;font-size:clamp(28px,min(4.6vw,7.6vh),66px);color:var(--lr-gold)}
/* One reel: a cream cylinder, shaded darker at the top and bottom edges. */
${t} .ep-reel{min-width:.74em;padding:0 .06em;border-radius:.1em;color:var(--lr-ink);
  background:linear-gradient(180deg,#8f8576 0%,#f3e9d2 22%,#fff8e6 50%,#f3e9d2 78%,#8f8576 100%);
  box-shadow:inset 0 0 0 .02em rgba(0,0,0,.5)}
${t} .ep-reel-word{gap:.07em}
${t} .ep-reel-still{color:var(--lr-cream);padding:0 .02em}

/* "Then …": a little paper ticket with notched ends. */
${t} .ep-stage .ep-then{align-self:flex-start;margin-top:min(26px,3vh);padding:6px 26px 8px;background:var(--lr-cream);color:var(--lr-ink);
  border:2px dashed rgba(200,16,46,.6);outline:4px solid var(--lr-cream);transform:rotate(-2deg);
  -webkit-mask:radial-gradient(circle 9px at 0 50%,transparent 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 9px at 100% 50%,transparent 98%,#000) right/51% 100% no-repeat;
  mask:radial-gradient(circle 9px at 0 50%,transparent 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 9px at 100% 50%,transparent 98%,#000) right/51% 100% no-repeat;
  filter:drop-shadow(0 5px 0 rgba(0,0,0,.4))}
${t} .ep-stage .ep-then .ep-label{color:var(--lr-red);font-size:17px}
${t} .ep-stage .ep-then b{font-family:var(--slab);font-style:normal;font-weight:400;font-size:clamp(18px,3.4vh,28px);color:var(--lr-ink)}

/* The Pick button: the machine's lever. The ball is the button; the chrome
   arm and base are drawn behind it. */
${t} .ep-stage .ep-coin svg{display:none}
${t} .ep-stage .ep-coin::before{content:"";position:absolute;left:24%;right:24%;bottom:0;height:22%;border-radius:14px 14px 8px 8px;
  background:${CHROME};border:3px solid var(--lr-ink);box-shadow:inset 0 -6px 0 rgba(0,0,0,.25),0 6px 0 rgba(0,0,0,.4)}
${t} .ep-stage .ep-coin::after{content:"";position:absolute;left:50%;width:9%;margin-left:-4.5%;top:22%;bottom:14%;border-radius:999px;
  background:${CHROME_V};border:3px solid var(--lr-ink);transform-origin:50% 100%;transition:transform .25s cubic-bezier(.3,1.4,.5,1)}
${t} .ep-stage .ep-pick{position:absolute;z-index:2;top:0;left:50%;width:calc(var(--coin-size) * .46);height:calc(var(--coin-size) * .46);
  margin-left:calc(var(--coin-size) * -.23);border:3px solid var(--lr-ink);
  background:radial-gradient(circle at 36% 30%,#fff 0 6%,#ff6b7f 16%,#e0102e 46%,#8a0016 100%);
  box-shadow:inset 0 -8px 14px rgba(0,0,0,.3),0 6px 0 rgba(0,0,0,.35),0 0 30px rgba(255,40,60,.45);
  transition:top .25s cubic-bezier(.3,1.4,.5,1)}
${t} .ep-stage .ep-pick:hover:not(:disabled){transform:scale(1.05)}
/* The lever pulls down only while the pick is on its way (the button is busy),
   never on the press itself: moving the ball out from under the pointer
   mid-click would lose the click. */
${t} .ep-stage .ep-coin:has(.ep-pick:disabled)::after{transform:scaleY(.62)}
${t} .ep-stage .ep-pick:disabled{top:26%}
${t} .ep-stage .ep-pick .ep-pick-word{font-family:var(--slab);font-style:normal;font-weight:400;font-size:calc(var(--coin-size) * .1);letter-spacing:.02em;
  color:#fff;text-shadow:2px 2px 0 rgba(27,5,8,.8)}
${t} .ep-stage .ep-pick .ep-pick-key{font-family:var(--fun);font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#fff;
  border-top:2px solid rgba(255,255,255,.7);margin-top:3px;padding-top:2px}

/* The counts: red LED credit displays. The tally: a row of lamps. */
${t} .ep-stage .ep-tally{background:linear-gradient(180deg,transparent,rgba(27,5,8,.6) 45%)}
${t} .ep-stage .ep-count{font-family:var(--fun);letter-spacing:.1em;color:var(--lr-cream)}
${t} .ep-stage .ep-count b{font-family:var(--led);font-weight:400;color:var(--lr-led);background:#0a0204;padding:0 10px;border:3px solid var(--lr-ink);
  border-radius:6px;box-shadow:inset 0 0 0 2px #3a0a10;text-shadow:0 0 8px rgba(255,74,74,.8);line-height:1.05}
${t} .ep-stage .ep-marks i{border-radius:5px;border:2px solid var(--lr-ink);background:linear-gradient(180deg,#4a1018,#2a070c)}
${t} .ep-stage .ep-marks i.is-done{border-color:var(--lr-ink);background:linear-gradient(180deg,#fff1b0,var(--lr-gold) 45%,#d9961a);box-shadow:0 0 10px rgba(255,207,74,.6)}
${t} .ep-stage .ep-marks i.is-now{border-color:var(--lr-ink);background:linear-gradient(180deg,#fff,#ffe9e9 45%,#ffb3b3);box-shadow:0 0 16px 3px rgba(255,255,255,.8)}
${t} .ep-stage .ep-switch{font-family:var(--fun);background:rgba(27,5,8,.7)}

/* Welcome page and empty states: on a chrome-framed panel. */
${t} .ep-stage .ep-welcome,${t} .ep-stage .ep-empty{max-width:62vw;border:8px solid transparent;border-radius:20px;
  background:linear-gradient(rgba(27,5,8,.92),rgba(27,5,8,.92)) padding-box,${CHROME} border-box;
  box-shadow:0 0 0 3px var(--lr-ink),0 12px 0 3px rgba(0,0,0,.45);padding:min(28px,3.4vh) 40px;
  flex:none;align-self:flex-start;margin:auto 0 auto min(56px,4vw)}
${t} .ep-stage .ep-welcome h2,${t} .ep-stage .ep-empty h2{font-family:var(--slab);font-weight:400;font-variation-settings:normal;letter-spacing:0;
  line-height:1.05;font-size:clamp(34px,min(5.2vw,9.5vh),80px);text-shadow:3px 3px 0 var(--lr-red)}
${t} .ep-stage .ep-welcome h2 i,${t} .ep-stage .ep-empty h2 i{font-style:normal;font-weight:400;color:var(--lr-gold)}
${t} .ep-stage .ep-welcome p{font-family:var(--fun);font-size:clamp(18px,3vh,24px)}
${t} .ep-stage .ep-welcome p.ep-label{color:var(--lr-gold)}

/* Buttons: chunky, with a pressed-in look. */
${t} .ep-btn{font-family:var(--fun);font-weight:400;font-size:18px;letter-spacing:.06em;border-radius:10px;border:3px solid var(--lr-ink);
  box-shadow:0 4px 0 var(--lr-ink)}
${t} .ep-btn:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 var(--lr-ink)}
${t} .ep-stage .ep-btn{background:var(--lr-cream);color:var(--lr-ink)}
${t} .ep-btn.is-primary{background:var(--lr-red);border-color:var(--lr-ink);color:#fff}

/* ═══════════ THE GAME ROOM (Classes screen) ═══════════ */
/* A loud arcade carpet: little stars and diamonds on deep purple. */
${t} .ep-paper{
  --fg:var(--lr-cream); --bg:#1e0b2e; --accent:var(--lr-gold); --line:rgba(255,241,214,.35); --focus:var(--lr-gold);
  background:
    radial-gradient(circle at 25% 25%,var(--lr-gold) 0 3px,transparent 4px) 0 0/56px 56px,
    radial-gradient(circle at 75% 75%,#2fd3c4 0 3px,transparent 4px) 0 0/56px 56px,
    conic-gradient(from 45deg at 50% 50%,#3a1450 0 25%,#2a0d3c 0 50%,#3a1450 0 75%,#2a0d3c 0) 0 0/28px 28px;
  background-color:#1e0b2e;
}
${t} .ep-paper h2.ep-big{font-family:var(--slab);font-weight:400;font-size:clamp(30px,3.6vw,46px);text-shadow:3px 3px 0 var(--lr-red)}
${t} .ep-paper h2.ep-big i{font-style:normal;font-weight:400;color:var(--lr-gold)}

/* Each section: a machine panel — cream face in a chrome frame, with a red
   heading band like the machine's top glass. */
${t} .ep-paper .ep-panel{--fg:var(--lr-ink);color:var(--lr-ink);border:6px solid transparent;border-radius:16px;padding:0 24px 24px;overflow:hidden;
  background:linear-gradient(var(--lr-cream),var(--lr-cream)) padding-box,${CHROME} border-box;box-shadow:0 0 0 3px var(--lr-ink),0 10px 0 3px rgba(0,0,0,.4)}
${t} .ep-paper .ep-panel > h2,${t} .ep-paper .ep-panel > h3{margin:0 -24px 12px;padding:12px 24px 10px;background:linear-gradient(180deg,#e01a3a,#a00c24);color:#fff;
  border-bottom:3px solid var(--lr-ink);font-family:var(--slab);font-weight:400;font-size:22px;letter-spacing:.03em;text-shadow:2px 2px 0 var(--lr-ink)}

/* The class list: reel-label tiles. The open class lights up gold. */
${t} .ep-classlist{border:0;display:flex;flex-direction:column;gap:12px}
${t} .ep-classlist button{border:3px solid var(--lr-ink);border-radius:12px;color:var(--lr-ink);
  background:linear-gradient(180deg,#b9ad95 0%,#f3e9d2 18%,#fff8e6 50%,#f3e9d2 82%,#b9ad95 100%);box-shadow:0 5px 0 var(--lr-ink)}
${t} .ep-classlist b{font-family:var(--slab);font-weight:400;font-size:18px}
${t} .ep-classlist span{font-family:var(--fun);color:#6a3a2a}
${t} .ep-classlist button[aria-current]{background:linear-gradient(180deg,#fff1b0,var(--lr-gold) 45%,#d9961a);box-shadow:0 5px 0 var(--lr-ink),0 0 24px rgba(255,207,74,.6)}
${t} .ep-classlist button[aria-current] span{color:var(--lr-ink)}
${t} .ep-addclass{font-family:var(--fun);letter-spacing:.06em;border:3px dashed var(--lr-cream);border-radius:12px;color:var(--lr-cream);background:rgba(255,241,214,.06)}
${t} .ep-addclass[aria-current]{border-style:solid;background:var(--lr-red);border-color:var(--lr-ink);color:#fff;box-shadow:0 5px 0 var(--lr-ink)}
${t} .ep-paper .ep-field > label{font-family:var(--fun);letter-spacing:.06em}
${t} .ep-paper .ep-hint{font-family:var(--fun);font-style:normal}
${t} .ep-paper .ep-input{border-radius:8px;border-color:var(--lr-ink)}
${t} .ep-paper .ep-input.is-title{font-family:var(--slab);font-style:normal;font-weight:400;font-size:28px}
${t} .ep-paper .ep-lined{font-family:var(--fun);font-size:21px;border-radius:8px;border:3px solid var(--lr-ink);
  background:repeating-linear-gradient(#fffdf6 0 39px,rgba(200,16,46,.18) 39px 40px);background-attachment:local}
${t} .ep-paper .ep-students .ep-student-name,${t} .ep-paper .ep-students .ep-input{font-family:var(--fun);font-size:22px}
${t} .ep-paper .ep-btn{background:#fff;color:var(--lr-ink)}
${t} .ep-paper .ep-btn.is-primary{background:var(--lr-red);color:#fff}
${t} .ep-paper .ep-btn.is-danger{color:var(--lr-red)}
${t} .ep-paper .ep-btn.is-danger.is-solid{background:var(--lr-red);color:#fff}
${t} .ep-msg{font-family:var(--fun);border-radius:10px}
${t} .ep-paper .ep-who{background:rgba(27,5,8,.6);padding:4px 12px;border-radius:999px}

/* The Look menu. */
${t} .ep-lookpanel{border-radius:14px;border:3px solid var(--lr-ink)}
${t} .ep-choices legend{font-family:var(--slab);font-weight:400}
${t} .ep-choice span{font-family:var(--fun);font-size:17px;border-radius:8px}

@media (prefers-reduced-motion:reduce){
  ${t} .ep-stage .ep-coin::after,${t} .ep-stage .ep-pick{transition:none}
}
`;
