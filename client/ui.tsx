// client/ui.tsx — small building blocks (buttons, text boxes, messages)
// styled for a projected classroom screen.
//
// Why not Spacefast's built-in kit? Its components use 14px text, and SPEC.md
// says nothing smaller than 12pt (16px). These use 18px text or larger, thick
// focus outlines for keyboard users, and real HTML elements so screen readers
// understand them.
import type { ComponentChildren, JSX } from "preact";
import { useEffect, useState } from "preact/hooks";

// Joins class names, skipping empty ones.
function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

// The outline shown when something has keyboard focus.
const FOCUS = "focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent";

type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
  big?: boolean;
};

export function Button({ variant = "secondary", big = false, class: extra, ...rest }: ButtonProps) {
  const look = {
    primary: "bg-accent text-white border-accent",
    secondary: "bg-surface text-ink border-ink-muted",
    danger: "bg-danger text-white border-danger",
  }[variant];
  return (
    <button
      type="button"
      {...rest}
      class={cx(
        "rounded-lg border-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50",
        big ? "px-8 py-4 text-3xl" : "px-4 py-2 text-lg",
        look,
        FOCUS,
        typeof extra === "string" && extra,
      )}
    />
  );
}

// Shared look for text boxes, big text areas and dropdowns.
const FIELD = cx(
  "w-full rounded-lg border-2 border-ink-muted bg-surface px-3 py-2 text-lg text-ink",
  FOCUS,
);

export function TextInput({ class: extra, ...rest }: JSX.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="text" {...rest} class={cx(FIELD, typeof extra === "string" && extra)} />;
}

export function TextArea({ class: extra, ...rest }: JSX.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...rest} class={cx(FIELD, "min-h-40", typeof extra === "string" && extra)} />;
}

export function SelectBox({ class: extra, ...rest }: JSX.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...rest} class={cx(FIELD, typeof extra === "string" && extra)} />;
}

// A label above a control, with an optional hint underneath the label.
export function Field(props: { label: string; htmlFor: string; hint?: string; children: ComponentChildren }) {
  const hintId = props.hint ? `${props.htmlFor}-hint` : undefined;
  return (
    <div class="flex flex-col gap-1">
      <label for={props.htmlFor} class="text-lg font-semibold">
        {props.label}
      </label>
      {props.hint && (
        <p id={hintId} class="text-base text-ink-muted">
          {props.hint}
        </p>
      )}
      {props.children}
    </div>
  );
}

// A message box. Uses an icon word (not just color) so it's clear without color.
// Errors are announced by screen readers right away (role="alert");
// success messages politely (role="status").
export function Message(props: { tone: "error" | "success" | "info"; children: ComponentChildren }) {
  const look = {
    error: { box: "border-danger", label: "Problem:", role: "alert" as const },
    success: { box: "border-success", label: "Done:", role: "status" as const },
    info: { box: "border-accent", label: "Note:", role: "status" as const },
  }[props.tone];
  return (
    <div role={look.role} class={cx("rounded-lg border-l-8 bg-surface p-3 text-lg", look.box)}>
      <strong>{look.label}</strong> {props.children}
    </div>
  );
}

// A white panel with a heading.
export function Panel(props: { title: string; children: ComponentChildren; headingLevel?: 2 | 3 }) {
  const Heading = props.headingLevel === 3 ? "h3" : "h2";
  return (
    <section class="flex flex-col gap-4 rounded-xl border-2 border-line bg-surface p-5">
      <Heading class="text-2xl font-bold">{props.title}</Heading>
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
