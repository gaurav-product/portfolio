import { useEffect, useState } from "react";
import { play } from "~/lib/sound";
import { chooseTheme, currentTheme, followDevice, type Theme } from "~/lib/theme";

/** Sun and moon. Shows the light that is on; a press opens the other one from here (lib/theme.ts). The icon is
 *  chosen by CSS from html[data-theme], so it is right before React wakes up. */
export function ThemeButton() {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    setTheme(currentTheme());
    const on = (e: Event) => setTheme((e as CustomEvent<Theme>).detail); // OS can change it too
    addEventListener("gos:theme", on);
    const stop = followDevice(setTheme);
    return () => { removeEventListener("gos:theme", on); stop(); };
  }, []);
  const press = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    chooseTheme(next, e.currentTarget); setTheme(next); play("theme");
  };
  return (
    <button type="button" onClick={press} className="js-only glass glass-squeeze glass-pill glass-round" data-testid="theme-button"
      aria-label="Dark mode" aria-pressed={theme === "dark"} title="Light or dark">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
        <g className="theme-sun"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5" /></g>
        <path className="theme-moon" d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z" />
      </svg>
    </button>
  );
}
