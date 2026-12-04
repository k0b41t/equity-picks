// client/index.tsx — the layout shared by every page.
//
// It adds the app's stylesheets (client/themes/: Roll Call, the base look,
// plus every other theme; and the decorations' CSS from
// client/Decorations.tsx) and the browser-tab icon, then shows the page in place of {children}.
// Each screen draws its own header (client/Header.tsx), because the header
// changes color with the screen: dark on the Pick "stage", light on the
// Classes "paper".
import type { ComponentChildren } from "preact";
import { useEffect } from "preact/hooks";
import { DECORATIONS_CSS } from "./Decorations";
import { LOOK_MENU_CSS } from "./LookMenu";
import { ALL_THEME_CSS } from "./themes";
import { FAVICON_SVG } from "./themes/roll-call";

// Puts our icon on the browser tab (once).
function useFavicon() {
  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = FAVICON_SVG;
  }, []);
}

export function Layout({ children }: { children: ComponentChildren }) {
  useFavicon();
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: ALL_THEME_CSS + DECORATIONS_CSS + LOOK_MENU_CSS }} />
      {children}
    </>
  );
}
