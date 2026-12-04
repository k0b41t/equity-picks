// client/ui.tsx — small building blocks (buttons, text boxes, messages)
// styled for a projected classroom screen.
//
// Their look comes from client/themes/roll-call.ts (the "ep-…" classes), so they match
// whichever mood they sit in: the dark Pick stage or the light Classes paper.
// Text is 18px or larger (SPEC.md: nothing under 12pt), focus outlines are
// thick for keyboard users, and they're real HTML elements so screen readers
// understand them.
import type { ComponentChildren, JSX } from "preact";
import { useEffect, useState } from "preact/hooks";

// Joins class names, skipping empty ones.
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "danger-solid";
  big?: boolean;
};

// A pill-shaped button. primary = filled, secondary = outlined,
// danger = maroon outline, danger-solid = filled maroon (for "Yes, delete").
export function Button({ variant = "secondary", big = false, class: extra, ...rest }: ButtonProps) {
  const look = {
    primary: "is-primary",
    secondary: "",
    danger: "is-danger",
    "danger-solid": "is-danger is-solid",
  }[variant];
  return (
    <button
      type="button"
      {...rest}
      class={cx("ep-btn", look, big && "is-big", typeof extra === "string" && extra)}
    />
  );
}

// Text boxes and dropdowns. `title` makes a big italic heading-style box
// (used for class names).
export function TextInput({ class: extra, ...rest }: JSX.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="text" {...rest} class={cx("ep-input", typeof extra === "string" && extra)} />;
}

// A names box drawn like lined notebook paper, one name per line.
export function TextArea({ class: extra, ...rest }: JSX.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...rest} class={cx("ep-lined", typeof extra === "string" && extra)} />;
}

export function SelectBox({ class: extra, ...rest }: JSX.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...rest} class={cx("ep-input", typeof extra === "string" && extra)} />;
}

// A small uppercase label above a control, with an optional hint under it.
export function Field(props: { label: string; htmlFor: string; hint?: string; children: ComponentChildren }) {
  return (
    <div class="ep-field">
      <label for={props.htmlFor}>{props.label}</label>
      {props.hint && (
        <p id={`${props.htmlFor}-hint`} class="ep-hint">
          {props.hint}
        </p>
      )}
      {props.children}
    </div>
  );
}

// A message box. Starts with a word ("Problem:", "Done:", "Note:") so it's
// clear without color. Errors are announced by screen readers right away
// (role="alert"); other messages politely (role="status").
export function Message(props: { tone: "error" | "success" | "info"; children: ComponentChildren }) {
  const look = {
    error: { label: "Problem:", role: "alert" as const },
    success: { label: "Done:", role: "status" as const },
    info: { label: "Note:", role: "status" as const },
  }[props.tone];
  return (
    <div role={look.role} class={cx("ep-msg", props.tone === "error" && "is-error")}>
      <strong>{look.label}</strong> {props.children}
    </div>
  );
}

// A section with a heavy rule and a serif heading.
export function Panel(props: { title: string; children: ComponentChildren; headingLevel?: 2 | 3 }) {
  const Heading = props.headingLevel === 3 ? "h3" : "h2";
  return (
    <section class="ep-panel">
      <Heading>{props.title}</Heading>
      {props.children}
    </section>
  );
}

// Like useState, but remembered in this browser (so a refresh keeps it).
// Used for small screen preferences only — never for student names.
export function useRemembered<T>(key: string, initial: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = window.localStorage.getItem(key);
      return saved === null ? initial : (JSON.parse(saved) as T);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be blocked (e.g. private browsing). The app still works;
      // it just won't remember this setting.
    }
  }, [key, value]);
  return [value, setValue];
}
