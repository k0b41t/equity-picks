// client/Decorations.tsx — the fun moving decorations behind the screen
// (snowfall, lights, leaves, pennants...; the full list is DECORATIONS in
// shared/looks.ts).
//
// HOW IT WORKS
// - <Decorations kinds={["snowfall", "twinkle-lights"]} /> draws one
//   full-window layer for each chosen decoration (they stack), made of small pieces
//   (flakes, bulbs, flags...). Each piece gets its own random
//   place, size, speed and color, stored as CSS variables (--x, --size, ...);
//   the CSS at the bottom of this file does all the moving.
// - The layer sits BEHIND everything (z-index -1): it never covers the name
//   or the buttons, can't be clicked, and screen readers skip it.
// - The rules (from SPEC.md, the same as Omega Assessment): nothing flashes
//   (every cycle is 2 seconds or longer), at most about 40 moving pieces,
//   and with "reduce motion" turned on the pieces simply hold still.
// - Colors are FIXED, not taken from the theme, so every decoration looks the
//   same in any theme: white snow, classic Christmas bulbs, autumn leaves...
// - Whether decorations show at all (the menu choice, and the on/off switch)
//   is decided by the screen that uses this (client/look.ts).
//
// TO ADD A DECORATION: add it to DECORATIONS in shared/looks.ts, add a
// "make" function below, list it in MAKERS, and add its CSS. Anything that
// stretches across the whole top (a wire, a rope) is drawn in STRANDS.
import type { JSX } from "preact";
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

// ---------------------------------------------------------------------------
// Shared helpers for the newer decorations.

// Picks one item from a list at random.
function pick<T>(rand: () => number, list: readonly T[]): T {
  return list[Math.floor(rand() * list.length)];
}

// Picks colors for a strand (flags, bulbs): random, but never the same color
// twice in a row, so it looks mixed like a real one.
function mixedColors(rand: () => number, colors: readonly string[], count: number): string[] {
  const out: string[] = [];
  let previous = -1;
  for (let i = 0; i < count; i++) {
    let c = Math.floor(rand() * colors.length);
    if (c === previous) c = (c + 1 + Math.floor(rand() * (colors.length - 1))) % colors.length;
    out.push(colors[c]);
    previous = c;
  }
  return out;
}

// Pieces that fall (or rise) like snow: a random spot, size, speed and sway.
// `extra` adds each decoration's own settings (color, tilt, ...).
function drifting(
  rand: () => number,
  count: number,
  cls: string,
  size: [number, number],
  duration: [number, number],
  extra: () => Record<string, string> = () => ({}),
): Piece[] {
  return Array.from({ length: count }, () => ({
    cls,
    vars: {
      "--x": `${rand() * 100}vw`,
      "--y": `${rand() * 100}vh`,
      "--size": `${size[0] + rand() * (size[1] - size[0])}px`,
      "--duration": `${duration[0] + rand() * (duration[1] - duration[0])}s`,
      "--sway-duration": `${3 + rand() * 3}s`,
      "--sway": `${15 + rand() * 35}px`,
      "--spin-duration": `${3 + rand() * 4}s`,
      "--tilt": `${rand() * 360}deg`,
      "--delay": `${-rand() * 40}s`,
      ...extra(),
    },
  }));
}

// Pennant banner: felt flags in classic colors.
const PENNANT_COLORS = ["#d6372b", "#2a5db0", "#f3c22c", "#2f9a4c", "#f07a22", "#f4efe2"];

// Pennant banner: a rope with three swags across the top, and triangle
// flags hanging from it that sway a little. The rope's curve is
// y = 3 + 96·t·(1 − t) px within each swag (t from 0 to 1), the same curve
// the SVG draws, so every flag hangs exactly on the rope.
function makePennantBanner(rand: () => number): Piece[] {
  const perSwag = 7;
  const colors = mixedColors(rand, PENNANT_COLORS, perSwag * 3);
  const flags = colors.map((color, i) => {
    const t = ((i % perSwag) + 0.5) / perSwag;
    return {
      cls: "ep-flag",
      vars: {
        "--x": `${(i + 0.5) * (100 / colors.length)}%`,
        "--y": `${3 + 96 * t * (1 - t) - 2}px`,
        "--color": color,
        "--duration": `${2.6 + rand() * 2}s`,
        "--delay": `${-rand() * 4}s`,
      },
    };
  });
  return [{ cls: "ep-rope", vars: {} }, ...flags];
}

// Pumpkin patch: friendly pumpkins (no faces) in the bottom-right corner,
// the one corner every screen leaves open, plus one small pumpkin peeking in
// from the left edge. They sit partly below the window's edge and rock a little.
const PUMPKIN_KINDS = ["orange", "deep", "cream"] as const;
function makePumpkinPatch(rand: () => number): Piece[] {
  // [side, distance from that edge (px), width (px)] for each pumpkin.
  const spots: ["left" | "right", number, number][] = [
    ["right", -12, 88],
    ["right", 64, 62],
    ["right", 118, 48],
    ["right", 160, 36],
    ["left", -22, 52],
  ];
  return spots.map(([side, from, w], i) => ({
    cls: `ep-pumpkin ep-pumpkin-${i === 0 ? "orange" : pick(rand, PUMPKIN_KINDS)}`,
    vars: {
      [side]: `${from}px`,
      "--w": `${w}px`,
      "--sink": i === 0 ? "14%" : "10%", // how much is below the window's edge
      "--duration": `${3 + rand() * 2.5}s`,
      "--delay": `${-rand() * 5}s`,
    },
  }));
}

// Stars & stripes: red, white and blue bunting swags across the top, with
// rosettes where they meet, and a few small stars drifting down.
const STAR_COLORS = ["#c8202f", "#1f3a8a", "#ffffff"];
function makeStarsStripes(rand: () => number): Piece[] {
  const rosettes = Array.from({ length: 6 }, (_, i) => ({ cls: "ep-rosette", vars: { "--x": `${i * 20}%` } }));
  const stars = drifting(rand, 16, "ep-star", [12, 22], [18, 30], () => ({ "--color": pick(rand, STAR_COLORS) }));
  return [{ cls: "ep-swags", vars: {} }, ...rosettes, ...stars];
}

// Paper lanterns: round lanterns hanging on strings of different lengths
// from the top, swinging slowly. They don't glow or flicker.
const LANTERN_KINDS = ["red", "gold", "coral"] as const;
function makePaperLanterns(rand: () => number): Piece[] {
  const count = 8;
  return Array.from({ length: count }, (_, i) => ({
    cls: `ep-lantern ep-lantern-${LANTERN_KINDS[(i + Math.floor(rand() * 2)) % LANTERN_KINDS.length]}`,
    vars: {
      "--x": `${(i + 0.3 + rand() * 0.4) * (100 / count)}%`,
      "--w": `${34 + rand() * 14}px`,
      "--string": `${8 + rand() * 36}px`,
      "--duration": `${3.5 + rand() * 3}s`,
      "--delay": `${-rand() * 6}s`,
    },
  }));
}

// Floating hearts: soft pinks, reds and white, rising slowly.
const HEART_COLORS = ["#f48fb1", "#e0344a", "#ff6f91", "#ffffff"];
function makeFloatingHearts(rand: () => number): Piece[] {
  return drifting(rand, 24, "ep-heart", [14, 30], [16, 28], () => ({
    "--color": pick(rand, HEART_COLORS),
    "--opacity": `${0.65 + rand() * 0.3}`,
  }));
}

// Shamrocks: three shades of green, tumbling down like the leaves.
const SHAMROCK_COLORS = ["#2e8b3e", "#4caf50", "#1f6b30"];
function makeShamrocks(rand: () => number): Piece[] {
  return drifting(rand, 22, "ep-shamrock", [24, 40], [16, 28], () => ({
    "--color": pick(rand, SHAMROCK_COLORS),
    "--opacity": `${0.7 + rand() * 0.25}`,
  }));
}

// Cherry blossoms: pink and white petals blowing sideways across the window.
const PETAL_COLORS = ["#ffc1d6", "#ffd9e6", "#ffffff", "#f7a8c4"];
function makeCherryBlossoms(rand: () => number): Piece[] {
  return Array.from({ length: 34 }, () => {
    const start = -10 + rand() * 80; // vh where it enters on the left
    return {
      cls: "ep-petal",
      vars: {
        "--y0": `${start}vh`,
        "--y1": `${start + 25 + rand() * 30}vh`, // drifts down as it crosses
        "--bx": `${rand() * 100}vw`, // where it rests with "reduce motion"
        "--by": `${rand() * 100}vh`,
        "--size": `${13 + rand() * 11}px`,
        "--color": pick(rand, PETAL_COLORS),
        "--duration": `${14 + rand() * 12}s`,
        "--spin-duration": `${2.4 + rand() * 2.4}s`,
        "--tilt": `${rand() * 360}deg`,
        "--delay": `${-rand() * 26}s`,
      },
    };
  });
}

// Bats & ghosts: friendly cartoon bats gliding across with slow, lazy flaps,
// and smiling ghosts floating up. Nothing scary: no fangs, no spooky faces.
function makeBatsGhosts(rand: () => number): Piece[] {
  const bats = Array.from({ length: 7 }, () => ({
    cls: "ep-bat",
    vars: {
      "--y": `${4 + rand() * 80}vh`,
      "--bx": `${rand() * 90}vw`,
      "--scale": `${0.7 + rand() * 0.5}`,
      "--direction": rand() < 0.5 ? "normal" : "reverse", // some fly left, some right
      "--duration": `${16 + rand() * 12}s`,
      "--bob-duration": `${2.4 + rand() * 1.6}s`,
      "--flap-duration": `${2 + rand() * 0.6}s`,
      "--delay": `${-rand() * 28}s`,
    },
  }));
  const ghosts = drifting(rand, 6, "ep-ghost-float", [38, 58], [26, 38], () => ({
    "--opacity": `${0.8 + rand() * 0.15}`,
  }));
  return [...ghosts, ...bats];
}

// Confetti: little paper squares, strips and dots in party colors,
// fluttering down. They turn slowly but never vanish edge-on or sparkle.
const CONFETTI_COLORS = ["#e63946", "#2a6fdb", "#ffd23f", "#2bb673", "#ff7eb6", "#8e5cf7", "#ff8c1a"];
function makeConfetti(rand: () => number): Piece[] {
  return drifting(rand, 40, "ep-confetti", [8, 13], [12, 22], () => {
    const shape = rand();
    return {
      "--color": pick(rand, CONFETTI_COLORS),
      "--h": shape < 0.45 ? "2.2" : "1", // strips are taller than wide
      "--round": shape > 0.8 ? "50%" : "1px", // some are dots
    };
  });
}

// Graduation caps: black caps with gold tassels, tossed up from the two
// bottom corners in slow arcs, tumbling a little.
function makeGradCaps(rand: () => number): Piece[] {
  return Array.from({ length: 10 }, (_, i) => {
    const left = i % 2 === 0;
    return {
      cls: "ep-cap",
      vars: {
        "--x": `${left ? 3 + rand() * 20 : 72 + rand() * 20}vw`,
        "--dx": `${(left ? 1 : -1) * (2 + rand() * 6)}vw`, // drifts toward the middle
        "--peak": `${10 + rand() * 30}vh`,
        "--rest": `${70 + rand() * 18}vh`, // where it rests with "reduce motion"
        "--w": `${44 + rand() * 20}px`,
        "--duration": `${9 + rand() * 5}s`,
        "--spin-duration": `${2.6 + rand() * 2}s`,
        "--delay": `${-rand() * 14}s`,
      },
    };
  });
}

const MAKERS: Record<DecorationId, (rand: () => number) => Piece[]> = {
  snowfall: makeSnowfall,
  "twinkle-lights": makeTwinkleLights,
  "falling-leaves": makeFallingLeaves,
  "pennant-banner": makePennantBanner,
  "pumpkin-patch": makePumpkinPatch,
  "stars-stripes": makeStarsStripes,
  "paper-lanterns": makePaperLanterns,
  "floating-hearts": makeFloatingHearts,
  shamrocks: makeShamrocks,
  "cherry-blossoms": makeCherryBlossoms,
  "bats-ghosts": makeBatsGhosts,
  confetti: makeConfetti,
  "grad-caps": makeGradCaps,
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

// The long pieces that stretch across the whole top of the window, drawn as
// SVG lines and shapes (stretched to the window's width).
const STRANDS: Record<string, (key: number) => JSX.Element> = {
  // The wire the light bulbs hang from: five gentle droops across the top.
  "ep-wire": (key) => (
    <svg key={key} class="ep-wire" viewBox="0 0 100 20" preserveAspectRatio="none">
      <path d="M0,2 Q10,22 20,2 T40,2 T60,2 T80,2 T100,2" />
    </svg>
  ),
  // The pennant banner's rope: three deep swags (see makePennantBanner).
  "ep-rope": (key) => (
    <svg key={key} class="ep-rope" viewBox="0 0 100 50" preserveAspectRatio="none">
      <path d="M0,3 Q16.667,51 33.333,3 T66.667,3 T100,3" />
    </svg>
  ),
  // Red, white and blue bunting: five swags, each a red band, a white band
  // and a blue top.
  "ep-swags": (key) => (
    <svg key={key} class="ep-swags" viewBox="0 0 100 30" preserveAspectRatio="none">
      {[0, 20, 40, 60, 80].map((x) => (
        <g key={x}>
          <path d={`M${x},0 Q${x + 10},56 ${x + 20},0Z`} fill="#c8202f" />
          <path d={`M${x},0 Q${x + 10},40 ${x + 20},0Z`} fill="#ffffff" />
          <path d={`M${x},0 Q${x + 10},24 ${x + 20},0Z`} fill="#1f3a8a" />
        </g>
      ))}
    </svg>
  ),
};

function DecorationLayer(props: { kind: DecorationId }) {
  // Each decoration gets its own seed, so snow and leaves don't share spots.
  const seed = 20261204 + Object.keys(MAKERS).indexOf(props.kind) * 7919;
  const pieces = useMemo(() => MAKERS[props.kind](randomFrom(seed)), [props.kind]);
  return (
    <div class="ep-decor" data-kind={props.kind} aria-hidden="true">
      {pieces.map((p, i) => STRANDS[p.cls]?.(i) ?? <i key={i} class={p.cls} style={p.vars} />)}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Drawings for the newer decorations, as tiny SVG pictures used in the CSS.
// One-color shapes (hearts, stars, petals...) are used as a "mask", so the
// piece's own --color fills them. Pictures with several colors (pumpkins,
// lanterns, ghosts, bats, caps) have their FIXED colors written in.
function svgUrl(viewBox: string, body: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}'>${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const HEART_PATH = "M50 88C20 66 4 50 4 30 4 15 16 5 29 5c10 0 17 6 21 14 4-8 11-14 21-14 13 0 25 10 25 25 0 20-16 36-46 58Z";
const HEART = svgUrl("0 0 100 100", `<path d='${HEART_PATH}'/>`);

// Three small hearts around the middle, plus a curved stem.
const SHAMROCK = svgUrl(
  "0 0 100 100",
  [0, 120, 240].map((r) => `<path transform='translate(50 47) rotate(${r}) scale(.45) translate(-50 -88)' d='${HEART_PATH}'/>`).join("") +
    "<path d='M50 50C54 66 60 80 70 94' fill='none' stroke='black' stroke-width='7' stroke-linecap='round'/>",
);

const STAR = svgUrl("0 0 100 100", "<path d='M50 4 61 38h35L68 59l11 35-29-21-29 21 11-35L4 38h35Z'/>");

// A cherry petal, with the little notch at its tip.
const PETAL = svgUrl("0 0 100 100", "<path d='M50 95C20 75 14 40 30 14c8-10 15-3 20 6 5-9 12-16 20-6 16 26 10 61-20 81Z'/>");

// A pumpkin: three lobes, ridges, a stem and a leaf. No face.
function pumpkin(main: string, dark: string): string {
  return svgUrl(
    "0 0 120 104",
    `<path d='M58 28C56 17 60 9 68 5l4 4c-6 4-7 10-6 19Z' fill='#5d6b2b'/>` +
      `<path d='M70 19c9-11 25-11 31-3-10 9-22 9-31 3Z' fill='#4f7a32'/>` +
      `<ellipse cx='36' cy='66' rx='31' ry='35' fill='${dark}'/>` +
      `<ellipse cx='84' cy='66' rx='31' ry='35' fill='${dark}'/>` +
      `<ellipse cx='60' cy='66' rx='31' ry='38' fill='${main}'/>` +
      `<path d='M60 29c-9 20-9 54 0 75M60 29c9 20 9 54 0 75' fill='none' stroke='${dark}' stroke-width='3' opacity='.7'/>`,
  );
}

// A round paper lantern with ribs, gold caps and a tassel.
function lantern(paper: string, rib: string, tassel: string): string {
  return svgUrl(
    "0 0 60 100",
    `<rect x='19' y='0' width='22' height='9' rx='2' fill='#8a5a12'/>` +
      `<ellipse cx='30' cy='45' rx='28' ry='36' fill='${paper}'/>` +
      `<ellipse cx='30' cy='45' rx='15' ry='36' fill='none' stroke='${rib}' stroke-width='2'/>` +
      `<ellipse cx='30' cy='45' rx='24' ry='36' fill='none' stroke='${rib}' stroke-width='1.6'/>` +
      `<path d='M30 9v72' stroke='${rib}' stroke-width='2'/>` +
      `<rect x='19' y='79' width='22' height='9' rx='2' fill='#8a5a12'/>` +
      `<path d='M26 88l-1 12M30 88v12M34 88l1 12' stroke='${tassel}' stroke-width='2.4' stroke-linecap='round'/>`,
  );
}

// A friendly ghost: wavy bottom, big round eyes, a small smile, pink cheeks.
const GHOST = svgUrl(
  "0 0 60 80",
  "<path d='M30 2C14 2 4 14 4 32v40c5 6 9-2 13 2 4 5 8-4 13 1 5-5 9 4 13-1 4-4 8 4 13-2V32C56 14 46 2 30 2Z' fill='#fbfbff' stroke='#b9b9c9' stroke-width='1.5'/>" +
    "<ellipse cx='22' cy='30' rx='3.6' ry='5' fill='#2b2b3a'/><ellipse cx='38' cy='30' rx='3.6' ry='5' fill='#2b2b3a'/>" +
    "<circle cx='16' cy='40' r='3.2' fill='#ffb3c1'/><circle cx='44' cy='40' r='3.2' fill='#ffb3c1'/>" +
    "<path d='M25 41q5 5 10 0' fill='none' stroke='#2b2b3a' stroke-width='2.4' stroke-linecap='round'/>",
);

// A bat: two scalloped wings, a round body with pointy ears, and big
// friendly eyes (white with dark pupils). No fangs.
const BAT = svgUrl(
  "0 0 100 50",
  "<g fill='#3d2a52'>" +
    "<path d='M46 22C36 9 17 5 2 13c6 4 8 10 6 16 6-4 12-3 15 3 4-5 10-5 13 1 2-5 6-7 10-5Z'/>" +
    "<path d='M54 22c10-13 29-17 44-9-6 4-8 10-6 16-6-4-12-3-15 3-4-5-10-5-13 1-2-5-6-7-10-5Z'/>" +
    "<ellipse cx='50' cy='30' rx='8' ry='12'/><circle cx='50' cy='18' r='8.5'/>" +
    "<path d='M43 14 42 3l6 7ZM57 14l1-11-6 7Z'/></g>" +
    "<circle cx='46.8' cy='17.5' r='2.7' fill='#fff'/><circle cx='53.2' cy='17.5' r='2.7' fill='#fff'/>" +
    "<circle cx='47.2' cy='17.9' r='1.3' fill='#1b1324'/><circle cx='53.6' cy='17.9' r='1.3' fill='#1b1324'/>",
);

// A graduation cap: the flat board, the cap under it, and a gold tassel.
const GRAD_CAP = svgUrl(
  "0 0 100 80",
  "<path d='M24 30v16c0 9 52 9 52 0V30L50 40Z' fill='#2a2a33'/>" +
    "<path d='M50 4 96 22 50 40 4 22Z' fill='#1d1d24' stroke='#55556a' stroke-width='1.5' stroke-linejoin='round'/>" +
    "<path d='M50 22 78 31v20' fill='none' stroke='#f2b705' stroke-width='2.6' stroke-linecap='round'/>" +
    "<rect x='74' y='49' width='8' height='15' rx='2' fill='#f2b705'/><circle cx='50' cy='22' r='3.2' fill='#f2b705'/>",
);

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

/* Shared by the newer decorations: a slow rise (the opposite of ep-fall),
   and a gentle swing back and forth. */
@keyframes ep-rise{from{translate:0 110vh}to{translate:0 -110vh}}
@keyframes ep-swing{from{rotate:-4deg}to{rotate:4deg}}

/* Pennant banner */
.ep-rope{top:0;left:0;width:100%;height:50px;overflow:visible}
.ep-rope path{fill:none;stroke:#9a7b52;stroke-width:2px;vector-effect:non-scaling-stroke}
.ep-flag{left:var(--x);top:var(--y);width:22px;height:29px;margin-left:-11px;transform-origin:50% 0;
  clip-path:polygon(0 0,100% 0,50% 100%);
  /* A slightly lighter folded-over top edge, like felt. */
  background:linear-gradient(rgba(255,255,255,.22) 0 16%,rgba(0,0,0,.12) 16% 19%,transparent 19%),var(--color);
  animation:ep-swing var(--duration) ease-in-out var(--delay) infinite alternate}

/* Pumpkin patch: each pumpkin sits on the bottom edge, partly below it. */
.ep-pumpkin{bottom:0;width:var(--w);aspect-ratio:120/104;translate:0 var(--sink);transform-origin:50% 90%;
  background:var(--img) center/contain no-repeat;filter:drop-shadow(0 0 1px rgba(255,255,255,.35));
  animation:ep-rock var(--duration) ease-in-out var(--delay) infinite alternate}
.ep-pumpkin-orange{--img:${pumpkin("#ef7d22", "#cf5f17")}}
.ep-pumpkin-deep{--img:${pumpkin("#d9621c", "#b44d12")}}
.ep-pumpkin-cream{--img:${pumpkin("#efe4c9", "#d3c39b")}}
@keyframes ep-rock{from{rotate:-3deg}to{rotate:3deg}}

/* Stars & stripes. The bunting layer sits behind the other decorations, so
   lights, flags and lanterns hang in front of it when they're stacked. */
.ep-decor[data-kind="stars-stripes"]{z-index:-2}
.ep-swags{top:0;left:0;width:100%;height:46px}
.ep-rosette{left:var(--x);top:-4px;width:20px;height:20px;margin-left:-10px;border-radius:50%;
  background:radial-gradient(circle,#c8202f 0 30%,#fff 31% 55%,#1f3a8a 56%)}
.ep-star{--shape:${STAR};left:var(--x);top:0;translate:0 var(--y);width:var(--size);height:var(--size);
  filter:drop-shadow(0 0 1px rgba(60,60,60,.45));
  animation:ep-fall var(--duration) linear var(--delay) infinite,ep-sway var(--sway-duration) ease-in-out var(--delay) infinite alternate}
.ep-star::before{content:"";position:absolute;inset:0;rotate:var(--tilt);background:var(--color);
  -webkit-mask:var(--shape) center/contain no-repeat;mask:var(--shape) center/contain no-repeat;
  animation:ep-turn var(--spin-duration) ease-in-out var(--delay) infinite alternate}

/* Paper lanterns: a string, then the lantern; the whole thing swings from the top. */
.ep-lantern{left:var(--x);top:0;width:var(--w);height:calc(var(--string) + var(--w) * 1.667);margin-left:calc(var(--w) / -2);
  transform-origin:50% 0;animation:ep-swing var(--duration) ease-in-out var(--delay) infinite alternate}
.ep-lantern::before{content:"";position:absolute;left:50%;top:0;width:2px;height:var(--string);margin-left:-1px;background:#6b4a1a}
.ep-lantern::after{content:"";position:absolute;left:0;right:0;bottom:0;height:calc(var(--w) * 1.667);
  background:var(--img) center/contain no-repeat;filter:drop-shadow(0 0 1px rgba(0,0,0,.35))}
.ep-lantern-red{--img:${lantern("#d7262e", "#a51920", "#f0b429")}}
.ep-lantern-gold{--img:${lantern("#f0b429", "#c58a10", "#d7262e")}}
.ep-lantern-coral{--img:${lantern("#f26b4f", "#c94a33", "#f0b429")}}

/* Floating hearts: rise and sway, turning a little. */
.ep-heart{left:var(--x);top:0;translate:0 var(--y);width:var(--size);height:var(--size);opacity:var(--opacity);
  filter:drop-shadow(0 0 1px rgba(60,60,60,.4));
  animation:ep-rise var(--duration) linear var(--delay) infinite,ep-sway var(--sway-duration) ease-in-out var(--delay) infinite alternate}
.ep-heart::before{content:"";position:absolute;inset:0;background:var(--color);
  -webkit-mask:${HEART} center/contain no-repeat;mask:${HEART} center/contain no-repeat;
  animation:ep-swing var(--spin-duration) ease-in-out var(--delay) infinite alternate}

/* Shamrocks: fall and sway like leaves; the clover inside turns slowly. */
.ep-shamrock{left:var(--x);top:0;translate:0 var(--y);width:var(--size);height:var(--size);opacity:var(--opacity);
  animation:ep-fall var(--duration) linear var(--delay) infinite,ep-sway var(--sway-duration) ease-in-out var(--delay) infinite alternate}
.ep-shamrock::before{content:"";position:absolute;inset:0;rotate:var(--tilt);background:var(--color);
  -webkit-mask:${SHAMROCK} center/contain no-repeat;mask:${SHAMROCK} center/contain no-repeat;
  animation:ep-turn var(--spin-duration) ease-in-out var(--delay) infinite alternate}

/* Cherry blossoms: petals blow from left to right, drifting down as they go. */
.ep-petal{left:0;top:0;translate:var(--bx) var(--by);width:var(--size);height:var(--size);
  filter:drop-shadow(0 0 1px rgba(120,60,80,.4));
  animation:ep-blow var(--duration) linear var(--delay) infinite}
.ep-petal::before{content:"";position:absolute;inset:0;rotate:var(--tilt);background:var(--color);
  -webkit-mask:${PETAL} center/contain no-repeat;mask:${PETAL} center/contain no-repeat;
  animation:ep-flutter var(--spin-duration) ease-in-out var(--delay) infinite alternate}
@keyframes ep-blow{from{translate:-8vw var(--y0)}to{translate:108vw var(--y1)}}
/* A gentle 3-D turn on a tilted axis, so the petal never goes edge-on and vanishes. */
@keyframes ep-flutter{from{transform:rotate3d(.5,.5,1,-50deg)}to{transform:rotate3d(.5,.5,1,50deg)}}

/* Bats & ghosts */
.ep-ghost-float{left:var(--x);top:0;translate:0 var(--y);width:var(--size);aspect-ratio:60/80;opacity:var(--opacity);
  background:${GHOST} center/contain no-repeat;
  animation:ep-rise var(--duration) linear var(--delay) infinite,ep-sway var(--sway-duration) ease-in-out var(--delay) infinite alternate}
/* A bat crosses the window (some left to right, some right to left),
   bobbing up and down; the picture inside squashes and stretches slowly,
   which reads as lazy wing flaps. */
.ep-bat{left:0;top:var(--y);translate:var(--bx) 0;width:84px;height:42px;scale:var(--scale);
  animation:ep-fly var(--duration) linear var(--delay) infinite var(--direction),ep-bob var(--bob-duration) ease-in-out var(--delay) infinite alternate}
.ep-bat::before{content:"";position:absolute;inset:0;background:${BAT} center/contain no-repeat;transform-origin:50% 40%;
  filter:drop-shadow(0 0 1.5px rgba(255,255,255,.6));
  animation:ep-flap var(--flap-duration) ease-in-out var(--delay) infinite alternate}
@keyframes ep-fly{from{translate:-12vw 0}to{translate:108vw 0}}
@keyframes ep-bob{from{transform:translateY(-14px)}to{transform:translateY(14px)}}
@keyframes ep-flap{from{scale:1 1}to{scale:1 .5}}

/* Confetti: falls, sways, and turns slowly on a tilted axis. */
.ep-confetti{left:var(--x);top:0;translate:0 var(--y);width:var(--size);height:calc(var(--size) * var(--h));
  animation:ep-fall var(--duration) linear var(--delay) infinite,ep-sway var(--sway-duration) ease-in-out var(--delay) infinite alternate}
.ep-confetti::before{content:"";position:absolute;inset:0;border-radius:var(--round);background:var(--color);rotate:var(--tilt);
  animation:ep-tumble var(--spin-duration) linear var(--delay) infinite}
@keyframes ep-tumble{from{transform:rotate3d(.5,.5,1,0deg)}to{transform:rotate3d(.5,.5,1,360deg)}}

/* Graduation caps: tossed up from the bottom, slowing at the top, then
   falling back down; they tumble a little on the way. */
.ep-cap{left:var(--x);top:0;translate:0 var(--rest);width:var(--w);aspect-ratio:100/80;
  background:${GRAD_CAP} center/contain no-repeat;filter:drop-shadow(0 0 1.5px rgba(255,255,255,.55));
  animation:ep-toss var(--duration) var(--delay) infinite,ep-turn var(--spin-duration) ease-in-out var(--delay) infinite alternate}
@keyframes ep-toss{
  0%{translate:0 104vh;animation-timing-function:cubic-bezier(.15,.6,.4,1)}
  50%{translate:var(--dx) var(--peak);animation-timing-function:cubic-bezier(.6,0,.85,.4)}
  100%{translate:calc(var(--dx) * 2) 104vh}}

/* "Reduce motion": everything holds still where it is. */
@media (prefers-reduced-motion:reduce){
  .ep-decor *,.ep-decor *::before,.ep-decor *::after{animation:none !important}
}
`;
