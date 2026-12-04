// client/GoogleSignIn.tsx — Google's official "Sign in with Google" button.
//
// Step 1 of signing in: Google's own script draws the button and handles the
// account picker. When the teacher picks an account, Google hands us an "ID
// token" (a signed note saying who they are). Step 2: we send it to our
// server's signIn action, which checks it with Google and returns our pass.
import { useEffect, useRef, useState } from "preact/hooks";
import { GOOGLE_CLIENT_ID, TEACHER_EMAIL_DOMAIN } from "../shared/teachers";
import { api, errorMessage } from "./api";
import { setSignedIn } from "./session";
import { Message } from "./ui";

const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";

// Loads Google's script once, no matter how many times the button appears.
let scriptLoading: Promise<void> | null = null;
function loadGoogleScript(): Promise<void> {
  if ((window as any).google?.accounts?.id) return Promise.resolve();
  scriptLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GOOGLE_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptLoading = null; // allow another try
      reject(new Error("Couldn't load Google sign-in. Check your internet connection and refresh."));
    };
    document.head.appendChild(script);
  });
  return scriptLoading;
}

export function GoogleSignIn() {
  const signIn = api.useAction("signIn");
  const buttonHost = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<{ tone: "error" | "info"; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadGoogleScript()
      .then(() => {
        if (cancelled || !buttonHost.current) return;
        const google = (window as any).google;
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          hd: TEACHER_EMAIL_DOMAIN, // suggests school accounts; the server enforces it
          callback: async (response: { credential?: string }) => {
            setStatus({ tone: "info", text: "Checking your sign-in…" });
            try {
              const result = await signIn(response.credential ?? "");
              setSignedIn(result);
            } catch (error) {
              setStatus({ tone: "error", text: errorMessage(error) });
            }
          },
        });
        google.accounts.id.renderButton(buttonHost.current, {
          type: "standard",
          theme: "outline", // a white button reads well on the dark maroon page
          size: "large",
          text: "signin_with",
          shape: "rectangular",
        });
      })
      .catch((error) => setStatus({ tone: "error", text: errorMessage(error) }));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div class="flex flex-col items-start gap-3">
      <div ref={buttonHost} />
      {status && <Message tone={status.tone}>{status.text}</Message>}
    </div>
  );
}
