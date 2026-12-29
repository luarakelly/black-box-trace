import { useEffect, useState, type MouseEvent } from "react";
import { Download, Moon, Sun } from "lucide-react";

import { Button, Stack } from "@luarakelly/intrinsic-ui";

import { lang, link, tr } from "../../../lib/i18n";
import { cvFile } from "../../../lib/site";

/**
 * "desktop": controls appear from the md/lg breakpoints up (inline header).
 * "mobile": always visible (inside the mobile menu, which itself only shows below md).
 */
type Variant = "desktop" | "mobile";

const visibility = (variant: Variant, desktopClass: string) =>
  variant === "desktop" ? desktopClass : "show-flex";

//
// THEME TOGGLE
//

type Theme = "dark" | "light";
const THEME_EVENT = "bbt:theme-change";

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function ThemeToggle({ variant = "desktop" }: { variant?: Variant }) {
  const [theme, setTheme] = useState<Theme>("light");

  // The inline script in BaseLayout (lib/theme.ts) already set the theme before paint;
  // read it here, and stay in sync with the other toggle (desktop header <-> mobile menu).
  useEffect(() => {
    setTheme(currentTheme());
    const onChange = () => setTheme(currentTheme());
    window.addEventListener(THEME_EVENT, onChange);
    return () => window.removeEventListener(THEME_EVENT, onChange);
  }, []);

  // the new theme opens as a circle from the button that was pressed (motion.css, "the lamp")
  function flip({ currentTarget }: MouseEvent<HTMLElement>) {
    const root = document.documentElement;
    if (!document.startViewTransition || !root.classList.contains("motion")) return toggle();
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const [x, y] = [left + width / 2, top + height / 2];
    root.style.setProperty("--lamp-x", `${x}px`);
    root.style.setProperty("--lamp-y", `${y}px`);
    root.style.setProperty("--lamp-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    root.classList.add("lamp-flip");
    document.startViewTransition(toggle).finished.finally(() => root.classList.remove("lamp-flip"));
  }

  function toggle() {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("theme", next);
    } catch {
      window.themeNow = () => next; // storage unavailable (private mode): the choice still holds for this page
    }
    window.showTheme(); // lib/theme.ts: it tells the other toggle too
  }

  return (
    <Button
      onClick={flip}
      aria-label={theme === "dark" ? tr("Switch to light theme") : tr("Switch to dark theme")}
      className={`${visibility(variant, "hide md:show-flex")} rounded-md text-muted`}
    >
      {/* what a press gives: the moon for the dark theme, the sun for the light one */}
      {theme === "light" ? (
        <Moon size={18} strokeWidth={1.75} />
      ) : (
        <Sun size={18} strokeWidth={1.75} />
      )}
    </Button>
  );
}

//
// LANGUAGE TOGGLE
//

/**
 * The way to the same page in the other language; it shows what a press gives, like the theme's button. The choice is kept, so the
 * first page opens in it the next time (BaseLayout), and what is open on the page (?project=, ?pick=) stays open.
 */
export function LangToggle({ variant = "desktop", path }: { variant?: Variant; path: string }) {
  const other = lang() === "en" ? "fi" : "en";
  const href = link(path, other);

  function change(e: MouseEvent<HTMLElement>) {
    try {
      localStorage.setItem("lang", other);
    } catch {
      /* no storage: the address alone says the language */
    }
    if (e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab
    e.preventDefault();
    window.location.href = href + window.location.search + window.location.hash;
  }

  return (
    <Button
      as="a"
      href={href}
      hrefLang={other}
      lang={other}
      onClick={change}
      aria-label={other === "fi" ? "FI: suomeksi" : "EN: in English"}
      title={other === "fi" ? "Suomeksi" : "In English"}
      className={`${visibility(variant, "hide md:show-flex")} text-xs font-semibold font-mono text-muted`}
    >
      {other === "fi" ? "🇫🇮 FI" : "🇬🇧 EN"}
    </Button>
  );
}

export function CvButton({ variant = "desktop" }: { variant?: Variant }) {
  return (
    <Button as="a" href={cvFile()} download className={`${visibility(variant, "hide md:show-flex")} btn-outline-accent gap-2 px-4 rounded-md`}>
      {tr("Download CV")}
      <Download size={15} strokeWidth={2} aria-hidden="true" />
    </Button>
  );
}

/** the language, the theme and the CV in a row; on small screens the CV is in the menu, and the other two stand beside the menu's button */
export function HeaderControls({ path }: { path: string }) {
  return (
    <Stack direction="row" align="center">
      <LangToggle path={path} />
      <ThemeToggle />
      <CvButton />
    </Stack>
  );
}
