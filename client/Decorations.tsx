// client/Decorations.tsx — the fun moving decorations behind the screen:
// snowfall, twinkling lights and falling leaves.
//
// HOW IT WORKS
// - <Decorations kinds={["snowfall", "twinkle-lights"]} /> draws one
//   full-window layer for each chosen decoration (they stack), made of small pieces
//   (flakes, bulbs, leaves). Each piece gets its own random
//   place, size, speed and color, stored as CSS variables (--x, --size, ...);
//   the CSS at the bottom of this file does all the moving.
// - The layer sits BEHIND everything (z-index -1): it never covers the name
//   or the buttons, can't be clicked, and screen readers skip it.
// - The rules (from SPEC.md, the same as Omega Assessment): nothing flashes
//   (every cycle is 2 seconds or longer), at most about 40 moving pieces,
//   and with "reduce motion" turned on the pieces simply hold still.
// - Colors are FIXED, not taken from the theme, so every decoration looks the
//   same in any theme: white snow, classic Christmas bulbs, autumn leaves.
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

// The classic Christmas-light bulb colors: red, green, blue, yellow, orange.
// Each bulb gets one at random (see makeTwinkleLights).
const BULB_COLORS = ["#e3262e", "#1f9e3c", "#2563eb", "#ffcc1f", "#ff7a1a"];

// Autumn leaf colors: rust, orange, gold, brown, deep red.
const LEAF_COLORS = ["#b5441d", "#e27a1f", "#e6b02a", "#7a4a22", "#a3241f"];

// Snowfall: soft white flakes drifting down and swaying side to side.
function makeSnowfall(rand: () => number): Piece[] {
  return Array.from({ length: 40 }, () => ({
    cls: "ep-flake",
    vars: {
      "--x": `${rand() * 100}vw`,
      "--y": `${rand() * 100}vh`,
      "--size": `${6 + rand() * 10}px`,
      "--opacity": `${0.45 + rand() * 0.45}`,
      "--duration": `${14 + rand() * 16}s`, // a slow fall: 14–30 seconds top to bottom
      "--sway-duration": `${3 + rand() * 4}s`,
      "--sway": `${10 + rand() * 30}px`,
      "--delay": `${-rand() * 30}s`, // negative = already part-way down when the page opens
    },
  }));
}

// Twinkling lights: a drooping strand of classic colored bulbs across the
// top of the window. Each bulb dims and brightens slowly (never blinks).
function makeTwinkleLights(rand: () => number): Piece[] {
  let previous = -1;
  const bulbs = Array.from({ length: 20 }, (_, i) => {
    // A random color, but never the same as the bulb right before it, so the
    // strand looks mixed like a real one (no rainbow, no clumps).
    let color = Math.floor(rand() * BULB_COLORS.length);
    if (color === previous) color = (color + 1 + Math.floor(rand() * (BULB_COLORS.length - 1))) % BULB_COLORS.length;
    previous = color;
    const x = (i + 0.5) * 5; // evenly spaced, % across the window
    const droop = Math.sin(((x % 20) / 20) * Math.PI) * 10; // matches the wire's droops
    return {
      cls: "ep-bulb",
      vars: {
        "--x": `${x}%`,
        "--y": `${6 + droop}px`,
        "--color": BULB_COLORS[color],
        "--duration": `${2.4 + rand() * 2}s`,
        "--delay": `${-rand() * 4}s`,
      },
    };
  });
  return [{ cls: "ep-wire", vars: {} }, ...bulbs];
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
      "--color": LEAF_COLORS[Math.floor(rand() * LEAF_COLORS.length)],
      "--tilt": `${rand() * 360}deg`,
      "--duration": `${16 + rand() * 14}s`,
      "--sway-duration": `${3 + rand() * 3}s`,
      "--sway": `${20 + rand() * 40}px`,
      "--spin-duration": `${4 + rand() * 4}s`,
      "--delay": `${-rand() * 30}s`,
    },
  }));
}

const MAKERS: Record<DecorationId, (rand: () => number) => Piece[]> = {
  snowfall: makeSnowfall,
  "twinkle-lights": makeTwinkleLights,
  "falling-leaves": makeFallingLeaves,
};

// Every chosen decoration, each on its own layer (so they stack).
export function Decorations(props: { kinds: DecorationId[] }) {
  return (
    <>
      {props.kinds.map((kind) => (
        <DecorationLayer key={kind} kind={kind} />
      ))}
    </>
  );
}

function DecorationLayer(props: { kind: DecorationId }) {
  // Each decoration gets its own seed, so snow and leaves don't share spots.
  const seed = 20261204 + Object.keys(MAKERS).indexOf(props.kind) * 7919;
  const pieces = useMemo(() => MAKERS[props.kind](randomFrom(seed)), [props.kind]);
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
  /* White, with a faint gray edge so flakes still show on light screens. */
  background:radial-gradient(circle,#fff 0 40%,rgba(255,255,255,0) 72%);
  filter:drop-shadow(0 0 1px rgba(60,60,60,.35));
  animation:ep-fall var(--duration) linear var(--delay) infinite,ep-sway var(--sway-duration) ease-in-out var(--delay) infinite alternate}

/* Twinkling lights */
.ep-wire{top:0;left:0;width:100%;height:24px;overflow:visible}
/* A dark green wire, like a real strand. */
.ep-wire path{fill:none;stroke:#1d4a27;stroke-opacity:.9;stroke-width:1.5px;vector-effect:non-scaling-stroke}
.ep-bulb{left:var(--x);top:var(--y);width:12px;height:17px;margin-left:-6px;border-radius:45% 45% 50% 50%/35% 35% 65% 65%;
  background:radial-gradient(circle at 40% 35%,rgba(255,255,255,.7) 0 12%,transparent 30%),var(--color);
  box-shadow:0 0 14px 4px var(--color);
  animation:ep-bulb var(--duration) ease-in-out var(--delay) infinite alternate}
.ep-bulb::before{content:"";position:absolute;top:-4px;left:3px;width:6px;height:5px;border-radius:1px;background:#1d4a27}
@keyframes ep-bulb{from{opacity:1}to{opacity:.6}}

/* Falling leaves: the box falls and sways; the leaf inside turns slowly. */
.ep-leaf{left:var(--x);top:0;translate:0 var(--y);width:var(--size);height:var(--size);opacity:var(--opacity);
  animation:ep-fall var(--duration) linear var(--delay) infinite,ep-sway var(--sway-duration) ease-in-out var(--delay) infinite alternate}
.ep-leaf::before{content:"";position:absolute;inset:0;border-radius:0 80% 0 80%;rotate:var(--tilt);
  background:linear-gradient(45deg,transparent 47%,rgba(0,0,0,.22) 48% 52%,transparent 53%),var(--color);
  animation:ep-turn var(--spin-duration) ease-in-out var(--delay) infinite alternate}
@keyframes ep-turn{from{transform:rotate(-35deg)}to{transform:rotate(35deg)}}

/* "Reduce motion": everything holds still where it is. */
@media (prefers-reduced-motion:reduce){
  .ep-decor > *,.ep-leaf::before{animation:none !important}
}
`;
