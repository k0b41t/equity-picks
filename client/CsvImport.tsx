// client/CsvImport.tsx — "Upload a CSV" and "Download CSV template".
//
// Uploading does NOT save anything by itself: the names it finds are added to
// the names box above, so the teacher can check them and then press the save
// button. The file is read here in the browser; only the names are sent on.
import { useState } from "preact/hooks";
import { CSV_TEMPLATE, CSV_TEMPLATE_FILENAME, namesFromCsv } from "../shared/csv";
import { Button, Message } from "./ui";

const MAX_FILE_BYTES = 1_000_000; // 1 MB is far more than any class roster

export function CsvImport(props: { id: string; onNames: (names: string[]) => void }) {
  const [status, setStatus] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  async function readFile(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ""; // so choosing the same file again still works
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setStatus({ tone: "error", text: "That file is too big to be a class roster." });
      return;
    }
    const result = namesFromCsv(await file.text());
    if (result.problem) {
      setStatus({ tone: "error", text: result.problem });
      return;
    }
    props.onNames(result.names);
    let text = `Found ${result.names.length} ${result.names.length === 1 ? "name" : "names"} in ${file.name}. Check them in the box above, then save.`;
    if (result.skipped > 0) text += ` Skipped ${result.skipped} that looked like ID numbers.`;
    setStatus({ tone: "success", text });
  }

  // Makes the template file in the browser and "downloads" it.
  function downloadTemplate() {
    const url = URL.createObjectURL(new Blob([CSV_TEMPLATE], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = CSV_TEMPLATE_FILENAME;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div class="flex flex-col gap-3 rounded-lg border-2 border-dashed border-line p-4">
      <div class="flex flex-wrap items-center gap-3">
        {/* The real file picker is visually hidden; its label is styled as a button. */}
        <input id={props.id} type="file" accept=".csv,text/csv" class="peer sr-only" onChange={readFile} />
        <label
          for={props.id}
          class="cursor-pointer rounded-lg border-2 border-ink-muted bg-surface px-4 py-2 text-lg font-semibold text-ink peer-focus-visible:outline-4 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
        >
          Upload a CSV file…
        </label>
        <Button onClick={downloadTemplate}>Download CSV template</Button>
      </div>
      <p class="text-base text-ink-muted">
        The CSV needs a "name" column (or "first name" and "last name"). Other columns, like student IDs, are ignored.
      </p>
      {status && <Message tone={status.tone}>{status.text}</Message>}
    </div>
  );
}

// Adds names to whatever is already typed in a names box (one per line).
export function appendNames(existing: string, names: string[]): string {
  const trimmed = existing.replace(/\s+$/, "");
  return (trimmed ? trimmed + "\n" : "") + names.join("\n");
}
