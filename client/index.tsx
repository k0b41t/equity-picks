// client/index.tsx — the layout shared by every page.
//
// It adds the app's stylesheet (client/theme.ts: colors, fonts, every screen's
// look) and the browser-tab icon, then shows the page in place of {children}.
// Each screen draws its own header (client/Header.tsx), because the header
// changes color with the screen: dark on the Pick "stage", light on the
// Classes "paper".
import type { ComponentChildren } from "preact";
import { useEffect } from "preact/hooks";
import { FAVICON_SVG, THEME_CSS } from "./theme";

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
      <style dangerouslySetInnerHTML={{ __html: THEME_CSS }} />
      {children}
    </>
  );
}
