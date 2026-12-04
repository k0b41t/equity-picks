// client/ClassManager.tsx — the "Classes" screen.
//
// Lets a teacher:
//   - make a new class (name + student names, one per line or from a CSV),
//   - rename or delete a class,
//   - add, rename, or remove students.
// Everything is saved on the server right away. The server double-checks
// every change (sign-in, ownership, name rules), so this screen only has to
// be friendly — not secure.
import { useEffect, useState } from "preact/hooks";
import { MAX_STUDENTS_PER_CLASS, parseNameList } from "../shared/roster";
import { api, errorMessage } from "./api";
import { useSession } from "./session";
import { CsvImport, appendNames } from "./CsvImport";
import { Button, Field, Message, Panel, TextArea, TextInput } from "./ui";

// "new" means the "New class" form is showing instead of an existing class.
const NEW = "new";

export function ClassManager(props: { classId: string; onClassChange: (id: string) => void }) {
  const session = useSession();
  const classes = api.useQuery("myClasses", session);
  if (classes === undefined) return <p class="ep-quiet">Loading your classes…</p>;

  // No classes yet, or "New class" chosen, or the remembered class is gone.
  const known = classes.some((c) => c.id === props.classId);
  const showing = known ? props.classId : NEW;

  // Two columns, like a ledger: the list of classes on the left, the chosen
  // class (or the "New class" form) on the right. On a narrow screen the
  // columns stack.
  return (
    <div class="ep-ledger">
      <nav aria-labelledby="classes-title">
        <h2 id="classes-title" class="ep-big">
          Your <i>classes</i>
        </h2>
        {classes.length > 0 && (
          <ul class="ep-classlist">
            {classes.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-current={c.id === showing ? "true" : undefined}
                  onClick={() => props.onClassChange(c.id)}
                >
                  <b>{c.name}</b>
                  <span>
                    {c.studentCount} {c.studentCount === 1 ? "student" : "students"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          class="ep-addclass"
          aria-current={showing === NEW ? "true" : undefined}
          onClick={() => props.onClassChange(NEW)}
        >
          + New class
        </button>
      </nav>

      <div class="ep-stack">
        {showing === NEW ? (
          <NewClassForm onCreated={props.onClassChange} />
        ) : (
          <ClassEditor key={showing} classId={showing} onDeleted={() => props.onClassChange(NEW)} />
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Making a new class.

function NewClassForm(props: { onCreated: (id: string) => void }) {
  const session = useSession();
  const createClass = api.useMutation("createClass");
  const [name, setName] = useState("");
  const [namesText, setNamesText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const names = parseNameList(namesText);

  async function save(event: Event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const id = await createClass({ session, name, names });
      props.onCreated(id); // switch to the new class
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel title="New class">
      <form class="ep-stack" style="gap:20px" onSubmit={save}>
        <Field label="Class name" htmlFor="new-class-name" hint='For example "Period 3 Math".'>
          <TextInput
            id="new-class-name"
            class="is-title"
            placeholder="Period 3 Math"
            value={name}
            maxLength={60}
            required
            onInput={(e) => setName(e.currentTarget.value)}
          />
        </Field>
        <Field
          label="Student names"
          htmlFor="new-class-names"
          hint="One name per line. You can paste a list. Names only — no student ID numbers."
        >
          <TextArea
            id="new-class-names"
            value={namesText}
            rows={10}
            onInput={(e) => setNamesText(e.currentTarget.value)}
          />
        </Field>
        <CsvImport id="new-class-csv" onNames={(found) => setNamesText(appendNames(namesText, found))} />
        <p aria-live="polite">
          {names.length} {names.length === 1 ? "student" : "students"}
          {names.length > MAX_STUDENTS_PER_CLASS && ` — that's more than the ${MAX_STUDENTS_PER_CLASS} allowed`}
        </p>
        {error && <Message tone="error">{error}</Message>}
        <div>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? "Saving…" : "Create class"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}

// ---------------------------------------------------------------------------
// Editing an existing class.

function ClassEditor(props: { classId: string; onDeleted: () => void }) {
  const session = useSession();
  const view = api.useQuery("classView", session, props.classId);
  if (view === undefined) return <p class="ep-quiet">Loading class…</p>;
  if (view === null) {
    return <Message tone="info">That class no longer exists. Choose another class.</Message>;
  }
  return (
    <>
      <RenameClass classId={view.id} name={view.name} />
      <AddStudents classId={view.id} studentCount={view.students.length} />
      <Panel title={`Students (${view.students.length})`}>
        {view.students.length === 0 ? (
          <p>No students yet. Add some above.</p>
        ) : (
          <ul class="ep-students">
            {view.students.map((s) => (
              <StudentRow key={s.id} id={s.id} name={s.name} />
            ))}
          </ul>
        )}
      </Panel>
      <DeleteClass classId={view.id} name={view.name} count={view.students.length} onDeleted={props.onDeleted} />
    </>
  );
}

function RenameClass(props: { classId: string; name: string }) {
  const session = useSession();
  const renameClass = api.useMutation("renameClass");
  const [name, setName] = useState(props.name);
  const [status, setStatus] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  useEffect(() => setName(props.name), [props.name]); // follow changes from elsewhere

  async function save(event: Event) {
    event.preventDefault();
    try {
      await renameClass({ session, classId: props.classId, name });
      setStatus({ tone: "success", text: "Class renamed." });
    } catch (e) {
      setStatus({ tone: "error", text: errorMessage(e) });
    }
  }

  return (
    <Panel title="Class name">
      <form class="flex flex-wrap items-end gap-3" onSubmit={save}>
        <div class="min-w-64 flex-1">
          <Field label="Name" htmlFor="rename-class">
            <TextInput
              id="rename-class"
              class="is-title"
              value={name}
              maxLength={60}
              required
              onInput={(e) => {
                setName(e.currentTarget.value);
                setStatus(null);
              }}
            />
          </Field>
        </div>
        <Button type="submit" disabled={name.trim() === props.name}>
          Save name
        </Button>
      </form>
      {status && <Message tone={status.tone}>{status.text}</Message>}
    </Panel>
  );
}

function AddStudents(props: { classId: string; studentCount: number }) {
  const session = useSession();
  const addStudents = api.useMutation("addStudents");
  const [text, setText] = useState("");
  const [status, setStatus] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const names = parseNameList(text);

  async function save(event: Event) {
    event.preventDefault();
    try {
      await addStudents({ session, classId: props.classId, names });
      setText("");
      setStatus({ tone: "success", text: `Added ${names.length} ${names.length === 1 ? "student" : "students"}.` });
    } catch (e) {
      setStatus({ tone: "error", text: errorMessage(e) });
    }
  }

  return (
    <Panel title="Add students">
      <form class="ep-stack" style="gap:20px" onSubmit={save}>
        <Field
          label="New student names"
          htmlFor="add-names"
          hint="One name per line. New students join the current round, so they get a turn soon."
        >
          <TextArea
            id="add-names"
            value={text}
            rows={5}
            onInput={(e) => {
              setText(e.currentTarget.value);
              setStatus(null);
            }}
          />
        </Field>
        <CsvImport id="add-csv" onNames={(found) => setText(appendNames(text, found))} />
        <div class="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="primary" disabled={names.length === 0}>
            Add {names.length || ""} {names.length === 1 ? "student" : "students"}
          </Button>
          <span class="ep-label">
            {props.studentCount} of {MAX_STUDENTS_PER_CLASS} spots used
          </span>
        </div>
      </form>
      {status && <Message tone={status.tone}>{status.text}</Message>}
    </Panel>
  );
}

// One student in the list. Normally it just shows their name with "Edit" and
// "Remove" buttons. "Edit" turns the name into a text box (for a typo, or a
// student who goes by a different name), with "Save" and "Cancel".
// Enter saves; Escape cancels.
function StudentRow(props: { id: string; name: string }) {
  const session = useSession();
  const renameStudent = api.useMutation("renameStudent");
  const removeStudent = api.useMutation("removeStudent");
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(props.name);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => setName(props.name), [props.name]); // follow changes from elsewhere

  const inputId = `student-${props.id}`;
  const editId = `edit-${props.id}`;
  const changed = name.trim() !== props.name;

  // Opening the editor puts the cursor in the box with the name selected,
  // so the teacher can just start typing.
  useEffect(() => {
    if (!editing) return;
    const box = document.getElementById(inputId) as HTMLInputElement | null;
    box?.focus();
    box?.select();
  }, [editing]);

  function startEditing() {
    setName(props.name);
    setError("");
    setConfirming(false);
    setEditing(true);
  }

  // Closing the editor puts focus back on this student's Edit button,
  // so keyboard users don't lose their place in the list.
  function stopEditing() {
    setName(props.name);
    setError("");
    setEditing(false);
    setTimeout(() => document.getElementById(editId)?.focus(), 0);
  }

  async function save(event: Event) {
    event.preventDefault();
    if (!changed) return stopEditing(); // nothing to save
    setBusy(true);
    setError("");
    try {
      await renameStudent({ session, studentId: props.id, name });
      setEditing(false);
      setTimeout(() => document.getElementById(editId)?.focus(), 0);
    } catch (e) {
      setError(errorMessage(e)); // e.g. too long, or looks like an ID number
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setError("");
    try {
      await removeStudent({ session, studentId: props.id });
    } catch (e) {
      setError(errorMessage(e));
      setConfirming(false);
    }
  }

  if (editing) {
    return (
      <li class="is-editing">
        <form onSubmit={save}>
          <label for={inputId} class="ep-sr">
            New name for {props.name}
          </label>
          <TextInput
            id={inputId}
            value={name}
            maxLength={60}
            required
            onInput={(e) => setName(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") stopEditing();
            }}
          />
          <Button type="submit" variant="primary" disabled={busy || name.trim() === ""}>
            {busy ? "Saving…" : "Save"}
          </Button>
          <Button onClick={stopEditing}>Cancel</Button>
        </form>
        {error && <Message tone="error">{error}</Message>}
      </li>
    );
  }

  return (
    <li>
      <div class="ep-student">
        <span class="ep-student-name">{props.name}</span>
        <Button id={editId} onClick={startEditing} aria-label={`Edit ${props.name}`}>
          Edit
        </Button>
        {/* Removing takes two clicks, so a slip of the finger can't do it. */}
        {confirming ? (
          <>
            <Button variant="danger-solid" onClick={remove} aria-label={`Yes, remove ${props.name}`}>
              Yes, remove
            </Button>
            <Button onClick={() => setConfirming(false)}>Cancel</Button>
          </>
        ) : (
          <Button variant="danger" onClick={() => setConfirming(true)} aria-label={`Remove ${props.name}`}>
            Remove
          </Button>
        )}
      </div>
      {error && <Message tone="error">{error}</Message>}
    </li>
  );
}

function DeleteClass(props: { classId: string; name: string; count: number; onDeleted: () => void }) {
  const session = useSession();
  const deleteClass = api.useMutation("deleteClass");
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    try {
      await deleteClass({ session, classId: props.classId });
      props.onDeleted();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <Panel title="Delete class">
      <p>
        Deleting removes the class and all {props.count} student names in it. This can't be undone.
      </p>
      <div class="flex flex-wrap gap-3">
        {confirming ? (
          <>
            <Button variant="danger-solid" onClick={remove}>
              Yes, delete “{props.name}”
            </Button>
            <Button onClick={() => setConfirming(false)}>Cancel</Button>
          </>
        ) : (
          <Button variant="danger" onClick={() => setConfirming(true)}>
            Delete this class
          </Button>
        )}
      </div>
      {error && <Message tone="error">{error}</Message>}
    </Panel>
  );
}
