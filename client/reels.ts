// client/reels.ts — plans the slot-machine "reels" name reveal.
//
// A theme can ask for reels instead of the usual scramble (see RevealName.tsx).
// Then every letter of the new name gets its own little reel: a strip of
// random letters that spins down and lands on the real letter. Like a real
// machine, the reels stop in a random order (not left to right), each at its
// own moment between REEL_FIRST_STOP_MS and REEL_LAST_STOP_MS.
//
// This file only does the planning (which letters spin, what's on each strip,
// when each stops). It has no screen code, so tests/reels.test.ts can check it.

/** When the first reel stops (ms after the pick shows). */
export const REEL_FIRST_STOP_MS = 700;
/** When the last reel stops: the whole reveal is over by then. */
export const REEL_LAST_STOP_MS = 1800;

// Letters for the spinning strips (no I/l/O/0 look-alikes).
const STRIP_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";

/** One character of the name: a spinning reel, or a still character such as a hyphen. */
export interface ReelCell {
  /** The real character that is shown at the end. */
  char: string;
  /** True for letters and digits (they spin); false for punctuation. */
  spins: boolean;
  /** When this reel stops, in ms (0 for still characters). */
  stopMs: number;
  /** The random letters on the strip above the real one (empty if not spinning). */
  strip: string[];
}

/**
 * Plans the reels for a name.
 * @param name    the name to reveal
 * @param spin    false gives the still version: every letter in its window, no strips
 * @param random  a random-number source (tests pass a fixed one)
 * @returns the name as words (split at spaces), each a list of cells
 */
export function planReels(name: string, spin = true, random: () => number = Math.random): ReelCell[][] {
  const words = name.split(/\s+/).filter((word) => word.length > 0);

  // First lay out every character, without timing yet.
  const plan: ReelCell[][] = words.map((word) =>
    Array.from(word).map((char) => ({
      char,
      spins: /[\p{L}\p{N}]/u.test(char),
      stopMs: 0,
      strip: [],
    })),
  );
  if (!spin) return plan;

  // Then give the spinning cells their stop times, spread evenly from the
  // first stop to the last, and shuffled so they land in a random order.
  const reels = plan.flat().filter((cell) => cell.spins);
  const stops = evenlySpread(reels.length);
  shuffle(stops, random);

  reels.forEach((reel, index) => {
    reel.stopMs = stops[index];
    // Longer spins get longer strips, so every reel seems to turn at about the same speed.
    const length = 6 + Math.round(reel.stopMs / 110);
    for (let i = 0; i < length; i++) {
      reel.strip.push(STRIP_LETTERS[Math.floor(random() * STRIP_LETTERS.length)]);
    }
  });

  return plan;
}

/**
 * The longest stop time in a plan: when the reveal is finished.
 * @param plan  a plan from planReels
 * @returns milliseconds (0 if nothing spins)
 */
export function lastStop(plan: ReelCell[][]): number {
  return Math.max(0, ...plan.flat().map((cell) => cell.stopMs));
}

/**
 * Stop times for a number of reels, evenly spaced from first to last stop.
 * A single reel stops at the last stop, so even a one-letter name gets a full spin.
 */
function evenlySpread(count: number): number[] {
  if (count === 1) return [REEL_LAST_STOP_MS];
  const step = (REEL_LAST_STOP_MS - REEL_FIRST_STOP_MS) / Math.max(1, count - 1);
  return Array.from({ length: count }, (_, i) => Math.round(REEL_FIRST_STOP_MS + i * step));
}

/** Shuffles a list in place (the Fisher–Yates method: every order equally likely). */
function shuffle(list: number[], random: () => number): void {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
}
