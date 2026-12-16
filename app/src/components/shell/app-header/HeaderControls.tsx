import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

import { Stack } from "../../../ui-lib/primitives/layout/Stack";
import { Button } from "../../../ui-lib/primitives/inputs/Button";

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
const THEME_EVENT = "mursu:theme-change";

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function ThemeToggle({ variant = "desktop" }: { variant?: Variant }) {
  const [theme, setTheme] = useState<Theme>("dark");

  // The inline script in BaseLayout already applied the saved theme before paint;
  // read it here, and stay in sync with the other toggle (desktop header <-> mobile menu).
  useEffect(() => {
    setTheme(currentTheme());
    const onChange = () => setTheme(currentTheme());
    window.addEventListener(THEME_EVENT, onChange);
    return () => window.removeEventListener(THEME_EVENT, onChange);
  }, []);

  function toggle() {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // storage unavailable (private mode): the theme still applies for this page
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <Button
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      className={`${visibility(variant, "hide md:show-flex")} rounded-md text-muted`}
    >
      {theme === "dark" ? (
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

export function LangToggle({ variant = "desktop" }: { variant?: Variant }) {
  const [lang, setLang] = useState<"en" | "fi">("en");

  useEffect(() => {
    const stored = localStorage.getItem("lang");
    setLang(stored === "fi" ? "fi" : "en");
  }, []);

  // Only the preference is stored for now. The page's lang attribute is NOT changed:
  // the content is English, and lang="fi" would make screen readers read it as Finnish.
  // Wire this to real translations when they exist.
  function toggle() {
    const next = lang === "en" ? "fi" : "en";
    setLang(next);
    localStorage.setItem("lang", next);
  }

  return (
    <Button
      onClick={toggle}
      aria-label="Toggle language"
      className={`${visibility(variant, "hide md:show-flex")} text-xs font-semibold font-mono text-muted`}
    >
      {lang === "en" ? "🇬🇧 EN" : "🇫🇮 FI"}
    </Button>
  );
}

//
// GITHUB LINK
//
export function GithubLink({
  href,
  variant = "desktop",
}: {
  href: string;
  variant?: Variant;
}) {
  return (
    <Button
      as="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${visibility(variant, "hide lg:show-flex")} rounded-md text-muted`}
      aria-label="GitHub"
    >
      <svg
        width={18}
        height={18}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
      </svg>
    </Button>
  );
}

//
// CONTROLS COMPOSITION
//

export function HeaderControls({
  githubUrl,
  variant = "desktop",
}: {
  githubUrl: string;
  variant?: Variant;
}) {
  return (
    <Stack
      direction="row"
      align="center"
    >
      <LangToggle variant={variant} />

      <ThemeToggle variant={variant} />

      <GithubLink href={githubUrl} variant={variant} />

      <Button
        as="a"
        href="/#contact"
        className={`${visibility(variant, "hide lg:show-flex")} px-4 rounded-md border`}
      >
        Get in touch
      </Button>
    </Stack>
  );
}
