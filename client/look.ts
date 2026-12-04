// client/look.ts — the teacher's chosen look (theme + decorations), and the
// on/off switch for decorations.
//
// - The look is saved on the server, in the teacher's account (see
//   server/looks.ts), so it follows them to any computer.
// - This computer also remembers the last look it showed, so the sign-in page
//   (and the first moment after a refresh) already looks right.
// - The decorations on/off switch is remembered on THIS computer only, like
//   Omega Assessment's effects switch: a teacher can turn decorations off on
//   the classroom projector but keep them at home.
import { useEffect, useState } from "preact/hooks";
import { cleanLook, type Look } from "../shared/looks";
import { api, errorMessage } from "./api";
import { useSession } from "./session";
import { applyTheme } from "./themes";
import { useRemembered } from "./ui";

const LAST_LOOK_KEY = "equity-picks:last-look";

// The look this computer showed last (or the default).
export function lastLookOnThisComputer(): Look {
  try {
    return cleanLook(JSON.parse(window.localStorage.getItem(LAST_LOOK_KEY) ?? "null"));
  } catch {
    return cleanLook(null);
  }
}

// Puts a look on the page and remembers it on this computer.
function showLook(look: Look) {
  applyTheme(look.theme);
  try {
    window.localStorage.setItem(LAST_LOOK_KEY, JSON.stringify(look));
  } catch {
    // Storage blocked: the look still shows, it just isn't remembered.
  }
}

// For the signed-out page: shows the last look this computer saw.
export function useLastLook(): Look {
  const [look] = useState(lastLookOnThisComputer);
  useEffect(() => showLook(look), [look]);
  return look;
}

// For signed-in screens: the teacher's saved look, and a way to change it.
// A change shows at once; if saving fails, it goes back and `error` says why.
export function useTeacherLook() {
  const session = useSession();
  const saved = api.useQuery("myLook", session); // undefined while loading
  const save = api.useMutation("setLook");
  const [pending, setPending] = useState<Look | null>(null); // shown while saving
  const [error, setError] = useState("");

  const look = pending ?? (saved ? cleanLook(saved) : lastLookOnThisComputer());
  useEffect(() => showLook(look), [look.theme, look.decorations.join(",")]);

  async function changeLook(next: Look) {
    setError("");
    setPending(next);
    try {
      await save({ session, ...next });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(null); // the server's saved look (now updated) takes over
    }
  }

  return { look, changeLook, error };
}

// The decorations on/off switch for this computer. On unless turned off.
export function useDecorationsOn(): [boolean, (on: boolean) => void] {
  return useRemembered("equity-picks:decorations-on", true);
}
