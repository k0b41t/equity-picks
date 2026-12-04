// client/RevealName.tsx — the "scramble, then settle" name reveal.
//
// When a new name is picked, its letters flicker through random letters for
// about half a second, settling left to right into the real name.
//   - Screen readers never hear the scramble: the flickering text is hidden
//     from them, and a separate hidden copy holds only the final name.
//   - The first name shown when the page opens doesn't scramble — only a
//     fresh pick does.
//   - If the computer's "reduce motion" setting is on, the name just appears.
// To turn the effect off for everyone, set REVEAL_MS to 0.
//
// A theme can ask for the slot-machine "reels" reveal instead, by setting
// --ep-reveal: reels in its CSS (Lucky Reels does). Each letter then spins in
// its own window and the reels stop in a random order (planned in reels.ts).
// The same rules apply: screen readers hear only the final name, the first
// name doesn't spin, and "reduce motion" skips it.
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { lastStop, planReels, type ReelCell } from "./reels";

const REVEAL_MS = 650;
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz";

function prefersLessMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** True when the page's theme asks for the reels reveal (--ep-reveal: reels). */
function themeWantsReels(): boolean {
  if (typeof document === "undefined") return false;
  return getComputedStyle(document.documentElement).getPropertyValue("--ep-reveal").trim() === "reels";
}

/**
 * Follows the page's theme: true while it asks for reels. The theme is put on
 * the page a moment after the first draw (and changes from the Look menu), so
 * this watches for those changes rather than checking only once.
 */
function useReelsTheme(): boolean {
  const [reels, setReels] = useState(themeWantsReels);
  useEffect(() => {
    const check = () => setReels(themeWantsReels());
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-ep-theme"] });
    return () => observer.disconnect();
  }, []);
  return reels;
}

/**
 * Shows a picked name with the theme's reveal: the scramble, or the reels.
 * @param props.name  the name to show
 */
export function RevealName(props: { name: string }) {
  const reelsTheme = useReelsTheme();
  const first = useRef(true);
  // While scrambling: the jumbled text to show. Null when the name stands still.
  const [scrambled, setScrambled] = useState<string | null>(null);
  // While spinning: the reels being spun. Null when the name stands still.
  const [spinning, setSpinning] = useState<ReelCell[][] | null>(null);

  // A layout effect runs before the screen is painted, so a new name never
  // shows up plainly for a moment before its effect starts.
  useLayoutEffect(() => {
    const finalName = props.name;
    const skip = first.current || REVEAL_MS <= 0 || prefersLessMotion();
    first.current = false;
    setScrambled(null);
    setSpinning(null);
    if (skip) return;

    // The reels: spin them, then go back to the still letters once the last lands.
    if (themeWantsReels()) {
      const plan = planReels(finalName);
      setSpinning(plan);
      const timer = window.setTimeout(() => setSpinning(null), lastStop(plan) + 150);
      return () => window.clearTimeout(timer); // a newer pick replaces this one
    }

    // The scramble: random letters that settle left to right.
    const start = performance.now();
    let frame = 0;
    function step(now: number) {
      const progress = Math.min(1, (now - start) / REVEAL_MS);
      const settled = Math.floor(progress * finalName.length); // letters already in place
      let text = "";
      for (let i = 0; i < finalName.length; i++) {
        const ch = finalName[i];
        // Keep spaces and punctuation still, so the name's shape stays steady.
        const keep = i < settled || !/[A-Za-z]/.test(ch);
        text += keep ? ch : LETTERS[Math.floor(Math.random() * LETTERS.length)];
      }
      setScrambled(progress < 1 ? text : null);
      if (progress < 1) frame = requestAnimationFrame(step);
    }
    step(start);
    return () => cancelAnimationFrame(frame); // a newer pick replaces this one
  }, [props.name]);

  const showReels = spinning !== null || reelsTheme;
  return (
    <>
      {showReels ? (
        <ReelWords plan={spinning ?? planReels(props.name, false)} spinning={spinning !== null} />
      ) : (
        <span aria-hidden="true">{scrambled ?? props.name}</span>
      )}
      <span class="ep-sr">{props.name}</span>
    </>
  );
}

/**
 * The name as reel windows. Words wrap like normal text (at the spaces); a
 * word's reels stay together.
 */
function ReelWords(props: { plan: ReelCell[][]; spinning: boolean }) {
  return (
    <span aria-hidden="true" class="ep-reels">
      {props.plan.map((word, w) => (
        <>
          {w > 0 && " "}
          <span class="ep-reel-word">
            {word.map((cell) =>
              cell.spins ? <Reel cell={cell} spinning={props.spinning} /> : <span class="ep-reel-still">{cell.char}</span>,
            )}
          </span>
        </>
      ))}
    </span>
  );
}

/**
 * One reel window. While spinning, its strip (the real letter on top, the
 * random letters below) slides down until the real letter sits in the window.
 */
function Reel(props: { cell: ReelCell; spinning: boolean }) {
  const { cell } = props;
  const style = `--cells:${cell.strip.length};--stop:${cell.stopMs}ms`;
  return (
    <span class="ep-reel">
      <span class={props.spinning ? "ep-reel-strip is-spinning" : "ep-reel-strip"} style={style}>
        <span>{cell.char}</span>
        {/* The random letters stack below the real one. They're placed by
            position, so a wide letter (like M) never makes the reel wider. */}
        {props.spinning && cell.strip.map((letter, i) => <span style={`top:${(i + 1) * 1.15}em`}>{letter}</span>)}
      </span>
    </span>
  );
}
