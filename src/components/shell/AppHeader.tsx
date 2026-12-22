import { useEffect, useState } from "react";
import { MenuIcon, MoonIcon, SunIcon } from "@/lib/icons";

const THEME_KEY = "forms-theme";

/** Square top bar button (Syntro: 48 px). */
const tile =
  "grid size-12 shrink-0 place-items-center rounded-[10px] bg-header-icon text-header-icon-foreground shadow-sm transition-colors hover:text-foreground";

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  root.dataset["theme"] = dark ? "dark" : "light";
  root.classList.toggle("dark", dark);
}

function ThemeButton() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY) !== "light";
    applyTheme(saved);
    setDark(saved);
  }, []);

  function toggle() {
    localStorage.setItem(THEME_KEY, dark ? "light" : "dark");
    applyTheme(!dark);
    setDark(!dark);
  }

  return (
    <button
      type="button"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className={tile}
    >
      {dark ? <MoonIcon size={20} /> : <SunIcon size={20} />}
    </button>
  );
}

/** UTC time and date. Rendered after the page loads, so server and browser show the same thing. */
function UtcClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const iso = now?.toISOString();
  return (
    <div className="mr-2 hidden w-24 text-center sm:block">
      <div className="text-base font-bold leading-tight tabular-nums">{iso?.slice(11, 19)}</div>
      <div className="text-xs tabular-nums text-muted-foreground">{iso?.slice(0, 10)}</div>
    </div>
  );
}

/** Syntro top bar, same as MEM staging: menu, module name, UTC clock, theme, user. */
export function AppHeader({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="flex h-[100px] shrink-0 items-center gap-4 border-b border-header-border bg-header px-6 text-header-foreground sm:gap-8">
      <button type="button" aria-label="Show or hide the menu" onClick={onMenu} className={tile}>
        <MenuIcon size={20} />
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xl font-bold">Forms Management</p>
        <p className="truncate text-sm text-muted-foreground">All your operations.</p>
      </div>
      <div className="flex items-center gap-4">
        <UtcClock />
        <ThemeButton />
        <span
          role="img"
          aria-label="User AK"
          className={`${tile} hidden text-sm text-foreground sm:grid`}
        >
          AK
        </span>
      </div>
    </header>
  );
}
