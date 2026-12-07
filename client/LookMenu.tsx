// client/LookMenu.tsx — the two small round buttons at the top right.
//
// 1. The Look button (a little palette) opens a panel with:
//    - Theme: a dropdown (pick one).
//    - Decorations: pill-shaped checkboxes sorted under season headings
//      (Fall, Winter, Spring, Anytime). Tick any number — they stack.
//      "Clear all" unticks them all at once.
//    Every change applies at once and is saved to the teacher's account
//    (client/look.ts). Close the panel with the button
//    again, the Escape key, or by clicking anywhere else.
// 2. The sparkle button turns decorations on and off on THIS computer.
//    It's hidden when no decorations are ticked (nothing to turn off).
//
// Both are real buttons with spoken labels; the theme is a real dropdown and
// decorations are real checkboxes, so they work with a keyboard (Tab, arrow
// keys, Space) and screen readers.
import { useEffect, useRef, useState } from "preact/hooks";
import { DECORATION_GROUPS, DECORATIONS, sortDecorations, THEMES, type DecorationId, type Look, type ThemeId } from "../shared/looks";
import { Message } from "./ui";

export function LookButtons(props: {
  look: Look;
  onChange: (look: Look) => void;
  error: string;
  decorationsOn: boolean;
  onDecorationsOn: (on: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // While open: Escape closes (and puts focus back on the button), and a
  // click outside the panel closes it.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    function onClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const hasDecoration = props.look.decorations.length > 0;

  // Ticks or unticks one decoration, keeping the others.
  function toggleDecoration(id: DecorationId, on: boolean) {
    const others = props.look.decorations.filter((d) => d !== id);
    props.onChange({ ...props.look, decorations: sortDecorations(on ? [...others, id] : others) });
  }

  return (
    <div class="ep-lookbtns" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        class="ep-iconbtn"
        aria-expanded={open}
        aria-controls="ep-look-panel"
        aria-label="Look: theme and decorations"
        title="Theme and decorations"
        onClick={() => setOpen(!open)}
      >
        <PaletteIcon />
      </button>

      {hasDecoration && (
        <button
          type="button"
          class="ep-iconbtn"
          role="switch"
          aria-checked={props.decorationsOn}
          aria-label="Decorations on this computer"
          title={props.decorationsOn ? "Decorations on (click to turn off)" : "Decorations off (click to turn on)"}
          onClick={() => props.onDecorationsOn(!props.decorationsOn)}
        >
          <SparkleIcon off={!props.decorationsOn} />
        </button>
      )}

      {open && (
        <div id="ep-look-panel" class="ep-lookpanel" role="group" aria-label="Theme and decorations">
          {/* Theme: one dropdown (there are too many themes for buttons). */}
          <fieldset class="ep-choices">
            <legend id="ep-theme-legend">Theme</legend>
            <div class="ep-lookselect">
              <select
                aria-labelledby="ep-theme-legend"
                value={props.look.theme}
                onChange={(e) => props.onChange({ ...props.look, theme: e.currentTarget.value as ThemeId })}
              >
                {THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </fieldset>

          {/* Decorations: checkboxes under season headings, two columns. */}
          <fieldset class="ep-choices">
            <legend>Decorations (pick any)</legend>
            <div class="ep-decorgrid">
              {DECORATION_GROUPS.map((group) => {
                const inGroup = DECORATIONS.filter((d) => d.group === group);
                if (inGroup.length === 0) return null; // no empty headings
                return (
                  <div key={group} class="ep-decorgroup" role="group" aria-labelledby={`ep-decor-${group}`}>
                    <p id={`ep-decor-${group}`} class="ep-decorhead">
                      {group}
                    </p>
                    {inGroup.map((d) => (
                      <label key={d.id} class="ep-choice">
                        <input
                          type="checkbox"
                          name="ep-decoration"
                          value={d.id}
                          checked={props.look.decorations.includes(d.id)}
                          onChange={(e) => toggleDecoration(d.id, e.currentTarget.checked)}
                        />
                        <span>{d.name}</span>
                      </label>
                    ))}
                  </div>
                );
              })}
            </div>
            {hasDecoration && (
              <button
                type="button"
                class="ep-linkbtn ep-clearall"
                onClick={() => props.onChange({ ...props.look, decorations: [] })}
              >
                Clear all
              </button>
            )}
          </fieldset>
          {hasDecoration && !props.decorationsOn && (
            <p class="ep-hint">Decorations are switched off on this computer (the sparkle button).</p>
          )}
          {props.error && <Message tone="error">{props.error}</Message>}
        </div>
      )}
    </div>
  );
}

// A small painter's palette, drawn in the current text color.
function PaletteIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path
        d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.6 1.7-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linejoin="round"
      />
      <circle cx="7.5" cy="11" r="1.4" fill="currentColor" />
      <circle cx="10" cy="7" r="1.4" fill="currentColor" />
      <circle cx="14.5" cy="7" r="1.4" fill="currentColor" />
    </svg>
  );
}

// A four-pointed sparkle; crossed out when decorations are off.
function SparkleIcon(props: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M12 2.5c.6 4.8 2.7 6.9 7.5 7.5-4.8.6-6.9 2.7-7.5 7.5-.6-4.8-2.7-6.9-7.5-7.5 4.8-.6 6.9-2.7 7.5-7.5Z" fill="currentColor" />
      <path d="M18.5 15.5c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3Z" fill="currentColor" />
      {props.off && <path d="M3 3 21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />}
    </svg>
  );
}

// The buttons' and panel's look; added to every page with the theme CSS.
// It uses the screen's own colors (--fg, --bg, --line), so it fits both the
// dark stage and the light paper in any theme.
export const LOOK_MENU_CSS = String.raw`
.ep-lookbtns{position:relative;display:flex;gap:8px}
.ep-iconbtn{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;border:2px solid var(--line);
  background:none;color:var(--fg);cursor:pointer}
.ep-iconbtn:hover{border-color:var(--fg)}
.ep-iconbtn[aria-expanded="true"]{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.ep-iconbtn[role="switch"][aria-checked="false"]{opacity:.75;border-style:dashed}
/* The panel never makes the page scroll: on a very short window it scrolls
   inside itself instead. */
.ep-lookpanel{position:absolute;right:0;top:calc(100% + 10px);z-index:30;width:min(480px,92vw);
  max-height:calc(100vh - 110px);overflow-y:auto;overscroll-behavior:contain;
  display:flex;flex-direction:column;gap:18px;padding:20px;border-radius:16px;
  background:var(--bg);color:var(--fg);border:2px solid var(--fg);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.ep-choices{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.ep-choices legend{font-family:var(--mono);font-size:16px;letter-spacing:.18em;text-transform:uppercase;padding:0;margin-bottom:8px}
.ep-choice{position:relative;cursor:pointer}
.ep-choice input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.ep-choice span{display:inline-block;padding:7px 14px;border-radius:999px;border:2px solid var(--line);font-size:18px;font-weight:600}
.ep-choice input:checked + span{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.ep-choice input:checked + span::before{content:"✓ "}
.ep-choice input:focus-visible + span{outline:4px solid var(--focus);outline-offset:3px}

/* Theme dropdown: a big rounded box with an arrow. */
.ep-lookselect{position:relative;width:100%}
.ep-lookselect select{appearance:none;width:100%;padding:10px 44px 10px 16px;border-radius:12px;border:2px solid var(--line);
  background:var(--bg);color:var(--fg);font-size:19px;font-weight:600;cursor:pointer}
.ep-lookselect select:hover{border-color:var(--fg)}
.ep-lookselect select:focus-visible{outline:4px solid var(--focus);outline-offset:3px}
.ep-lookselect select option{color:var(--fg);background:var(--bg)}
.ep-lookselect::after{content:"↓";position:absolute;right:16px;top:50%;translate:0 -50%;font-size:20px;pointer-events:none}

/* Decorations: season groups in two columns, with smaller pills. */
.ep-decorgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px;width:100%}
.ep-decorgroup{display:flex;flex-wrap:wrap;align-content:flex-start;gap:6px}
.ep-decorhead{width:100%;margin:0;font-size:13px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;opacity:.75}
.ep-lookpanel .ep-decorgrid .ep-choice span{padding:5px 11px;font-size:15px}
.ep-clearall{margin-top:12px;font-size:14px}
`;
