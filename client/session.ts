// client/session.ts — remembers the teacher's sign-in pass in this browser.
//
// After Google sign-in, the server hands the page a signed pass (see
// server/session.ts). We keep it in this browser so a refresh doesn't sign the
// teacher out, and send it with every request. The pass expires on its own
// after a school day; "Sign out" forgets it right away.
import { useEffect, useState } from "preact/hooks";
import type { Session } from "../server/session";

export type SignedIn = { session: Session; name: string; email: string };

const KEY = "equity-picks:session";
const listeners = new Set<(value: SignedIn | null) => void>();

function load(): SignedIn | null {
  try {
    const saved = window.localStorage.getItem(KEY);
    return saved ? (JSON.parse(saved) as SignedIn) : null;
  } catch {
    return null;
  }
}

let current: SignedIn | null = load();

function save(value: SignedIn | null) {
  current = value;
  try {
    if (value) window.localStorage.setItem(KEY, JSON.stringify(value));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the sign-in still works until the page is closed.
  }
  for (const listener of listeners) listener(value);
}

export const setSignedIn = (value: SignedIn) => save(value);

export function signOutLocally() {
  save(null);
  // Tell Google not to sign this person straight back in automatically.
  (window as any).google?.accounts?.id?.disableAutoSelect?.();
}

// The current sign-in (or null), kept up to date for any component using it.
export function useSignedIn(): SignedIn | null {
  const [value, setValue] = useState(current);
  useEffect(() => {
    listeners.add(setValue);
    setValue(current);
    return () => void listeners.delete(setValue);
  }, []);
  return value;
}

// For screens that only appear when signed in: the pass to send with requests.
export function useSession(): Session {
  const signedIn = useSignedIn();
  // TeacherHome only renders when signed in; an empty pass just gets refused.
  return signedIn?.session ?? { data: "", sig: "" };
}
