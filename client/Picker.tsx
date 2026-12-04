// client/Picker.tsx — the "Pick" screen, made to be projected in class.
//
//   1. Choose a class from the dropdown.
//   2. Press "Pick a student" (or the Space bar / Enter key).
//   3. The chosen name appears in the big "Selected" box.
// The server does the picking and saves progress, so the fairness carries on
// after a refresh, on another computer, or the next day. Absent student?
// Just pick again — they count as picked (see SPEC.md).
import { useEffect, useRef, useState } from "preact/hooks";
import { api, errorMessage } from "./api";
import { useSession } from "./session";
import { Button, Field, Message, SelectBox, useRemembered } from "./ui";

export function Picker(props: {
  classId: string;
  onClassChange: (id: string) => void;
  onManageClasses: () => void;
}) {
  const session = useSession();
  const classes = api.useQuery("myClasses", session);
  if (classes === undefined) return <p class="text-lg">Loading your classes…</p>;

  if (classes.length === 0) {
    return (
      <div class="flex flex-col items-start gap-4">
        <p class="text-2xl">Welcome! Start by adding your first class.</p>
        <Button variant="primary" onClick={props.onManageClasses}>
          Add a class
        </Button>
      </div>
    );
  }

  const known = classes.some((c) => c.id === props.classId);
  return (
    <div class="flex flex-col gap-6">
      <div class="max-w-xl">
        <Field label="Class" htmlFor="pick-class">
          <SelectBox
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
          </SelectBox>
        </Field>
      </div>
      {known && <PickPanel key={props.classId} classId={props.classId} onManageClasses={props.onManageClasses} />}
    </div>
  );
}

function PickPanel(props: { classId: string; onManageClasses: () => void }) {
  const session = useSession();
  const view = api.useQuery("classView", session, props.classId);
  const pick = api.useMutation("pick");
  const [showUpNext, setShowUpNext] = useRemembered("equity-picks:show-up-next", false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pickStudent() {
    if (busy) return; // ignore extra presses while the server is answering
    setBusy(true);
    setError("");
    try {
      await pick({ session, classId: props.classId });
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

  if (view === undefined) return <p class="text-lg">Loading class…</p>;
  if (view === null) return <Message tone="info">That class no longer exists. Choose another class.</Message>;

  const total = view.students.length;
  if (total === 0) {
    return (
      <div class="flex flex-col items-start gap-4">
        <p class="text-2xl">This class has no students yet.</p>
        <Button variant="primary" onClick={props.onManageClasses}>
          Add students
        </Button>
      </div>
    );
  }

  return (
    <div class="flex flex-col gap-6">
      {/* The big "Selected" display. aria-live makes screen readers read each new name. */}
      <section
        aria-labelledby="selected-label"
        class="flex min-h-64 flex-col items-center justify-center gap-2 rounded-2xl border-4 border-ink bg-surface p-8 text-center"
      >
        <h2 id="selected-label" class="text-2xl font-semibold uppercase tracking-wide text-ink-muted">
          Selected
        </h2>
        <p aria-live="polite" aria-atomic="true" class="text-6xl font-bold break-words sm:text-8xl">
          {view.selected ?? <span class="text-4xl font-semibold text-ink-muted">Press Pick to start</span>}
        </p>
      </section>

      <div class="flex flex-wrap items-center gap-4">
        <Button id="pick-button" variant="primary" big onClick={pickStudent} disabled={busy}>
          {busy ? "Picking…" : "Pick a student"}
        </Button>
        <p class="text-lg text-ink-muted">
          or press <kbd class="rounded border-2 border-line px-2 font-mono">Space</kbd>
        </p>
      </div>
      {error && <Message tone="error">{error}</Message>}

      <div class="flex flex-wrap items-center justify-between gap-4 border-t-2 border-line pt-4">
        {/* The "Up next" on/off switch: a real checkbox, announced as a switch. */}
        <label class="flex cursor-pointer items-center gap-3 text-xl">
          <input
            type="checkbox"
            role="switch"
            checked={showUpNext}
            onChange={(e) => setShowUpNext(e.currentTarget.checked)}
            class="size-6 cursor-pointer accent-accent focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
          Show who's up next
        </label>
        <p class="text-xl">
          {view.leftThisRound} of {total} still to go this round
        </p>
      </div>

      {showUpNext && (
        <section aria-labelledby="up-next-label" class="rounded-2xl border-2 border-ink-muted bg-surface p-5 text-center">
          <h2 id="up-next-label" class="text-xl font-semibold uppercase tracking-wide text-ink-muted">
            Up next
          </h2>
          <p class="text-4xl font-bold break-words">{view.upNext}</p>
        </section>
      )}
    </div>
  );
}
