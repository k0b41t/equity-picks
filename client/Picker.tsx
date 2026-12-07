// client/Picker.tsx — the "Pick" screen, made to be projected in class.
//
//   1. Choose a class from the big italic class line at the top.
//   2. Press the gold "Pick" coin (or the Space bar / Enter key).
//   3. The chosen name appears huge under "Now calling".
// Along the bottom, the tally shows one mark per student: gold once they've
// had a turn this round (no names, just marks), with "called" and "to go"
// counts beside it.
// The server does the picking and saves progress, so the fairness carries on
// after a refresh, on another computer, or the next day. Absent student?
// Just pick again — they count as picked (see SPEC.md).
// The look of every piece here lives in client/themes/roll-call.ts (the "ep-…" classes).
import { useEffect, useRef, useState } from "preact/hooks";
import { api, errorMessage } from "./api";
import { RevealName } from "./RevealName";
import { useSession } from "./session";
import { Button, Message, cx, useRemembered } from "./ui";

export function Picker(props: {
  classId: string;
  onClassChange: (id: string) => void;
  onManageClasses: () => void;
}) {
  const session = useSession();
  const classes = api.useQuery("myClasses", session);
  if (classes === undefined) return <p class="ep-quiet">Loading your classes…</p>;

  if (classes.length === 0) {
    return (
      <section class="ep-empty" aria-labelledby="empty-title">
        <h2 id="empty-title">
          Welcome. <i>Let's add a class.</i>
        </h2>
        <Button variant="primary" big onClick={props.onManageClasses}>
          Add your first class
        </Button>
      </section>
    );
  }

  const known = classes.some((c) => c.id === props.classId);
  return (
    <>
      <div class="ep-classline">
        {/* The class chooser: a real dropdown, styled as a big italic line. */}
        <label class="ep-classpick">
          <span class="ep-sr">Class</span>
          <select
            id="pick-class"
            value={known ? props.classId : ""}
            onChange={(e) => props.onClassChange(e.currentTarget.value)}
          >
            {!known && <option value="">Choose a class…</option>}
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <span class="ep-meta">No repeats until everyone's had a turn</span>
      </div>
      {known && <PickPanel key={props.classId} classId={props.classId} onManageClasses={props.onManageClasses} />}
    </>
  );
}

// Very long names get a smaller size so they still fit on the screen.
function nameSize(name: string): string {
  if (name.length > 22) return "is-xlong";
  if (name.length > 13) return "is-long";
  return "";
}

function PickPanel(props: { classId: string; onManageClasses: () => void }) {
  const session = useSession();
  const view = api.useQuery("classView", session, props.classId);
  const pick = api.useMutation("pick");
  const [showUpNext, setShowUpNext] = useRemembered("equity-picks:show-up-next", false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // How many picks this teacher has made on this screen. Each new pick
  // redraws the "burst" layer below, which restarts any effect a theme draws
  // there (Jackpot's fireworks and confetti). Zero means nothing picked yet,
  // so opening the page never sets anything off.
  const [pickCount, setPickCount] = useState(0);

  async function pickStudent() {
    if (busy) return; // ignore extra presses while the server is answering
    setBusy(true);
    setError("");
    try {
      await pick({ session, classId: props.classId });
      setPickCount((count) => count + 1);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  // Space or Enter picks, as long as the teacher isn't using some other
  // control (typing, a dropdown, a different button). Buttons already react to
  // Space/Enter themselves, including the Pick button.
  const pickRef = useRef(pickStudent);
  pickRef.current = pickStudent;
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== " " && event.key !== "Enter") return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      const target = event.target as HTMLElement | null;
      if (target && target.closest("input, textarea, select, button, a, [contenteditable]")) return;
      event.preventDefault(); // stop Space from scrolling the page
      void pickRef.current();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Put keyboard focus on the Pick button when a class opens.
  useEffect(() => document.getElementById("pick-button")?.focus(), [view === undefined]);

  if (view === undefined) return <p class="ep-quiet">Loading class…</p>;
  if (view === null) {
    return (
      <div class="ep-empty">
        <Message tone="info">That class no longer exists. Choose another class.</Message>
      </div>
    );
  }

  const total = view.students.length;
  if (total === 0) {
    return (
      <section class="ep-empty" aria-labelledby="nobody-title">
        <h2 id="nobody-title">
          No students <i>yet.</i>
        </h2>
        <Button variant="primary" big onClick={props.onManageClasses}>
          Add students
        </Button>
      </section>
    );
  }

  // How far through this round we are. "called" counts the person showing now.
  const called = total - view.leftThisRound;

  return (
    <>
      {/* The burst layer: empty and hidden unless a theme styles it. The key
          makes a brand-new layer for each pick, so its effect plays again.
          Six pieces give a theme things to animate (fireworks, confetti…). */}
      {pickCount > 0 && (
        <div key={pickCount} class="ep-burst" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      )}

      {/* The middle of the stage. aria-live makes screen readers read each new name. */}
      <section class="ep-callout" aria-labelledby="now-label">
        {/* A huge outlined number behind everything: picks so far this round. */}
        <div class="ep-ghost" aria-hidden="true">
          {called}
        </div>
        <h2 id="now-label" class="ep-label ep-now">
          Now calling
        </h2>
        <p aria-live="polite" aria-atomic="true" class={cx("ep-name", view.selected && nameSize(view.selected))}>
          {view.selected ? <RevealName name={view.selected} /> : <span class="ep-waiting">Press Pick to start.</span>}
        </p>
        {showUpNext && view.upNext && (
          <p class="ep-then">
            <span class="ep-label">then</span>
            <b>{view.upNext}</b>
          </p>
        )}
        {error && (
          <div style="margin-top:20px;max-width:640px">
            <Message tone="error">{error}</Message>
          </div>
        )}

        {/* The Pick button: a gold coin, ringed by a slowly turning motto. */}
        <div class="ep-coin">
          <svg viewBox="0 0 250 250" aria-hidden="true">
            <defs>
              <path id="ep-ring" d="M125,125 m-108,0 a108,108 0 1,1 216,0 a108,108 0 1,1 -216,0" />
            </defs>
            {/* textLength makes the motto fill the whole ring in every theme's font:
                the browser evens out the letter spacing so there's no empty gap.
                The ring (radius 108) is about 679 units around. It must sit on
                <text>, not <textPath>: Chrome ignores it on <textPath>. */}
            <text textLength="676" lengthAdjust="spacing">
              <textPath href="#ep-ring">
                {/* The motto wraps around, so it ends with a space before the first
                    "E" again. A non-breaking space (\u00a0): a plain space at the very
                    end would be dropped by the browser. */}
                {"EVERYONE GETS A TURN ✱ EVERYONE GETS A TURN ✱\u00a0"}
              </textPath>
            </text>
          </svg>
          <button
            id="pick-button"
            type="button"
            class="ep-pick"
            onClick={pickStudent}
            disabled={busy}
            aria-label={busy ? "Picking…" : "Pick a student (or press Space)"}
          >
            <span class="ep-pick-word">{busy ? "…" : "Pick"}</span>
            <span class="ep-pick-key">space</span>
          </button>
        </div>
      </section>

      {/* The tally: one mark per student this round. Screen readers get the sentence instead. */}
      <section class="ep-tally" aria-label="This round">
        <p class="ep-count">
          <b>{called}</b>called
        </p>
        <div class="ep-marks" role="img" aria-label={`${called} of ${total} students called this round`}>
          {view.students.map((s, i) => (
            <i
              key={s.id}
              class={i < called - 1 ? "is-done" : i === called - 1 && view.selected ? "is-now" : i < called ? "is-done" : ""}
            />
          ))}
        </div>
        <p class="ep-count is-right">
          <b>{view.leftThisRound}</b>to go
        </p>
        <div class="ep-tally-foot">
          {/* The "Up next" on/off switch, announced as a switch. */}
          <button
            type="button"
            role="switch"
            aria-checked={showUpNext}
            class="ep-switch"
            onClick={() => setShowUpNext(!showUpNext)}
          >
            Show who's up next · <b>{showUpNext ? "on" : "off"}</b>
          </button>
        </div>
      </section>
    </>
  );
}
