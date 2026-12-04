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
import { useEffect, useRef, useState } from "preact/hooks";

const REVEAL_MS = 650;
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz";

function prefersLessMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function RevealName(props: { name: string }) {
  const [shown, setShown] = useState(props.name);
  const first = useRef(true);

  useEffect(() => {
    const finalName = props.name;
    if (first.current || REVEAL_MS <= 0 || prefersLessMotion()) {
      first.current = false;
      setShown(finalName);
      return;
    }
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
      setShown(text);
      if (progress < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame); // a newer pick replaces this one
  }, [props.name]);

  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span class="ep-sr">{props.name}</span>
    </>
  );
}
