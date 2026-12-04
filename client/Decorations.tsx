// client/Decorations.tsx — the fun moving decorations behind the screen:
// snowfall, twinkling lights, falling leaves and light glints.
//
// HOW IT WORKS
// - <Decorations kind="snowfall" /> draws a full-window layer of small pieces
//   (flakes, bulbs, leaves, bands of light). Each piece gets its own random
//   place, size, speed and color, stored as CSS variables (--x, --size, ...);
//   the CSS at the bottom of this file does all the moving.
// - The layer sits BEHIND everything (z-index -1): it never covers the name
//   or the buttons, can't be clicked, and screen readers skip it.
// - The rules (from SPEC.md, the same as Omega Assessment): nothing flashes
//   (every cycle is 2 seconds or longer), at most about 40 moving pieces,
//   colors come from the theme (--deco-1, --deco-2, --deco-3, set per screen
//   in client/themes/), and with "reduce motion" turned on the pieces simply
//   hold still in their places.
// - Whether decorations show at all (the menu choice, and the on/off switch)
//   is decided by the screen that uses this (client/look.ts).
//
// TO ADD A DECORATION: add it to DECORATIONS in shared/looks.ts, add a
// "make" function below, list it in MAKERS, and add its CSS.
import { useMemo } from "preact/hooks";
import type { DecorationId } from "../shared/looks";

// One piece: its CSS class and its CSS variables.
type Piece = { cls: string; vars: Record<string, string> };

// A small random-number maker that gives the same numbers every time for the
// same seed, so the pieces don't jump around when the screen redraws.
function randomFrom(seed: number) {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return (n - 1) / 2147483646;
  };
}

// The three theme colors, chosen at random for each piece.
const COLORS = ["var(--deco-1)", "var(--deco-2)", "var(--deco-3)"];

// Snowfall: soft round flakes drifting down and swaying side to side.
function makeSnowfall(rand: () => number): Piece[] {
  return Array.from({ length: 40 }, () => ({
    cls: "ep-flake",
    vars: {
      "--x": `${rand() * 100}vw`,
      "--y": `${rand() * 100}vh`,
      "--size": `${6 + rand() * 10}px`,
      "--opacity": `${0.45 + rand() * 0.45}`,
      "--color": rand() < 0.75 ? "var(--deco-1)" : "var(--deco-2)",
      "--duration": `${14 + rand() * 16}s`, // a slow fall: 14–30 seconds top to bottom
      "--sway-duration": `${3 + rand() * 4}s`,
      "--sway": `${10 + rand() * 30}px`,
      "--delay": `${-rand() * 30}s`, // negative = already part-way down when the page opens
    },
  }));
}

// Twinkling lights: a drooping strand of bulbs across the top, plus a few
// soft twinkles around the page. Bulbs dim and brighten slowly (never blink).
function makeTwinkleLights(rand: () => number): Piece[] {
  const bulbs = Array.from({ length: 20 }, (_, i) => {
    const x = (i + 0.5) * 5; // evenly spaced, % across the window
    const droop = Math.sin(((x % 20) / 20) * Math.PI) * 10; // matches the wire's droops
    return {
      cls: "ep-bulb",
      vars: {
        "--x": `${x}%`,
        "--y": `${6 + droop}px`,
        "--color": COLORS[i % 3],
        "--duration": `${2.4 + rand() * 2}s`,
        "--delay": `${-rand() * 4}s`,
      },
    };
  });
  const twinkles = Array.from({ length: 14 }, () => ({
    cls: "ep-twinkle",
    vars: {
      "--x": `${rand() * 100}vw`,
      "--y": `${10 + rand() * 88}vh`,
      "--size": `${10 + rand() * 16}px`,
      "--color": COLORS[Math.floor(rand() * 3)],
      "--duration": `${2.5 + rand() * 3}s`,
      "--delay": `${-rand() * 6}s`,
    },
  }));
  return [{ cls: "ep-wire", vars: {} }, ...bulbs, ...twinkles];
}

// Falling leaves: pointed-oval leaves tumbling slowly down.
function makeFallingLeaves(rand: () => number): Piece[] {
  return Array.from({ length: 24 }, () => ({
    cls: "ep-leaf",
    vars: {
      "--x": `${rand() * 100}vw`,
      "--y": `${rand() * 100}vh`,
      "--size": `${16 + rand() * 16}px`,
      "--opacity": `${0.6 + rand() * 0.35}`,
      "--color": COLORS[Math.floor(rand() * 3)],
      "--tilt": `${rand() * 360}deg`,
      "--duration": `${16 + rand() * 14}s`,
      "--sway-duration": `${3 + rand() * 3}s`,
      "--sway": `${20 + rand() * 40}px`,
      "--spin-duration": `${4 + rand() * 4}s`,
      "--delay": `${-rand() * 30}s`,
    },
  }));
}

// Light glints: a few wide, faint bands of light sweeping slowly across,
// plus soft glows that drift and gently brighten. A sheen, never a flash.
function makeLightGlints(rand: () => number): Piece[] {
  const bands = Array.from({ length: 3 }, (_, i) => ({
    cls: "ep-band",
    vars: {
      "--duration": `${11 + i * 3}s`,
      "--delay": `${-i * 5 - rand() * 3}s`,
      "--color": i === 1 ? "var(--deco-2)" : "var(--deco-1)",
    },
  }));
  const glows = Array.from({ length: 7 }, () => ({
    cls: "ep-glow",
    vars: {
      "--x": `${rand() * 100}vw`,
      "--y": `${rand() * 100}vh`,
      "--size": `${180 + rand() * 220}px`,
      "--color": rand() < 0.5 ? "var(--deco-1)" : "var(--deco-2)",
      "--drift-x": `${-60 + rand() * 120}px`,
      "--drift-y": `${-40 + rand() * 80}px`,
      "--duration": `${8 + rand() * 8}s`,
      "--delay": `${-rand() * 10}s`,
    },
  }));
  return [...bands, ...glows];
}

const MAKERS: Record<Exclude<DecorationId, "none">, (rand: () => number) => Piece[]> = {
  snowfall: makeSnowfall,
  "twinkle-lights": makeTwinkleLights,
  "falling-leaves": makeFallingLeaves,
  "light-glints": makeLightGlints,
};

export function Decorations(props: { kind: DecorationId }) {
  const pieces = useMemo(
    () => (props.kind === "none" ? [] : MAKERS[props.kind](randomFrom(20261204))),
    [props.kind],
  );
  if (pieces.length === 0) return null;
  return (
    <div class="ep-decor" data-kind={props.kind} aria-hidden="true">
      {pieces.map((p, i) =>
        p.cls === "ep-wire" ? (
          // The wire the bulbs hang from: four gentle droops across the top.
          <svg key={i} class="ep-wire" viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0,2 Q10,22 20,2 T40,2 T60,2 T80,2 T100,2" />
          </svg>
        ) : (
          <i key={i} class={p.cls} style={p.vars} />
        ),
      )}
    </div>
  );
}

// The decorations' look. Added to every page with the theme CSS.
// Only opacity and movement are animated (smooth, and easy on old laptops).
export const DECORATIONS_CSS = String.raw`
/* The layer: fills the window, behind the screen's content. */
.ep-screen{position:relative;isolation:isolate}
.ep-decor{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.ep-decor > *{position:absolute;display:block}
@media print{.ep-decor{display:none}}

/* Shared movements: a slow fall, and a gentle side-to-side sway. */
@keyframes ep-fall{from{translate:0 -110vh}to{translate:0 110vh}}
@keyframes ep-sway{from{transform:translateX(calc(var(--sway) * -1))}to{transform:translateX(var(--sway))}}

/* Snowfall */
.ep-flake{left:var(--x);top:0;translate:0 var(--y);width:var(--size);height:var(--size);border-radius:50%;opacity:var(--opacity);
  background:radial-gradient(circle,var(--color) 0 40%,transparent 72%);
  animation:ep-fall var(--duration) linear var(--delay) infinite,ep-sway var(--sway-duration) ease-in-out var(--delay) infinite alternate}

/* Twinkling lights */
.ep-wire{top:0;left:0;width:100%;height:24px;overflow:visible}
.ep-wire path{fill:none;stroke:var(--fg);stroke-opacity:.55;stroke-width:1.5px;vector-effect:non-scaling-stroke}
.ep-bulb{left:var(--x);top:var(--y);width:10px;height:14px;margin-left:-5px;border-radius:45% 45% 50% 50%/35% 35% 65% 65%;
  background:var(--color);box-shadow:0 0 12px 3px var(--color);
  animation:ep-bulb var(--duration) ease-in-out var(--delay) infinite alternate}
.ep-bulb::before{content:"";position:absolute;top:-3px;left:3px;width:4px;height:4px;border-radius:1px;background:var(--fg);opacity:.7}
@keyframes ep-bulb{from{opacity:1}to{opacity:.4}}
.ep-twinkle{left:var(--x);top:var(--y);width:var(--size);height:var(--size);border-radius:50%;
  background:radial-gradient(circle,var(--color) 0 30%,transparent 70%);opacity:.3;
  animation:ep-twinkle var(--duration) ease-in-out var(--delay) infinite alternate}
@keyframes ep-twinkle{from{opacity:.1;transform:scale(.6)}to{opacity:.8;transform:scale(1)}}

/* Falling leaves: the box falls and sways; the leaf inside turns slowly. */
.ep-leaf{left:var(--x);top:0;translate:0 var(--y);width:var(--size);height:var(--size);opacity:var(--opacity);
  animation:ep-fall var(--duration) linear var(--delay) infinite,ep-sway var(--sway-duration) ease-in-out var(--delay) infinite alternate}
.ep-leaf::before{content:"";position:absolute;inset:0;border-radius:0 80% 0 80%;rotate:var(--tilt);
  background:linear-gradient(45deg,transparent 47%,rgba(0,0,0,.22) 48% 52%,transparent 53%),var(--color);
  animation:ep-turn var(--spin-duration) ease-in-out var(--delay) infinite alternate}
@keyframes ep-turn{from{transform:rotate(-35deg)}to{transform:rotate(35deg)}}

/* Light glints: wide soft bands sweeping across, and drifting glows. */
.ep-band{top:-50vh;left:0;width:40vw;height:200vh;opacity:.16;
  background:linear-gradient(90deg,transparent,var(--color) 40%,var(--color) 60%,transparent);
  --from:calc(-40vw - 45vh);--to:calc(100vw + 45vh);
  transform:translateX(var(--from)) rotate(24deg);
  animation:ep-sweep var(--duration) ease-in-out var(--delay) infinite}
@keyframes ep-sweep{0%{transform:translateX(var(--from)) rotate(24deg)}60%,100%{transform:translateX(var(--to)) rotate(24deg)}}
.ep-glow{left:var(--x);top:var(--y);width:var(--size);height:var(--size);margin:calc(var(--size) / -2) 0 0 calc(var(--size) / -2);
  border-radius:50%;background:radial-gradient(closest-side,var(--color),transparent);opacity:.14;
  animation:ep-drift var(--duration) ease-in-out var(--delay) infinite alternate}
@keyframes ep-drift{from{opacity:.08;transform:translate(0,0)}to{opacity:.22;transform:translate(var(--drift-x),var(--drift-y))}}

/* "Reduce motion": everything holds still where it is. Bands rest at the
   left edge as a faint sheen. */
@media (prefers-reduced-motion:reduce){
  .ep-decor > *,.ep-leaf::before{animation:none !important}
  .ep-band{transform:translateX(-10vw) rotate(24deg)}
}
`;
