import { useEffect, useState } from "react";
import { Download, Moon, Rss, Sun } from "lucide-react";

import { Button, Stack } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../../lib/site";
import { GithubIcon, LinkedinIcon } from "../icons";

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
// SOCIAL LINKS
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
      className={`${visibility(variant, "hide lg:show-flex")} rounded-md text-muted icon-link`}
      aria-label="GitHub"
    >
      <GithubIcon />
    </Button>
  );
}

export function LinkedinLink({ variant = "desktop" }: { variant?: Variant }) {
  return (
    <Button
      as="a"
      href={SITE.linkedin}
      target="_blank"
      rel="noopener noreferrer"
      className={`${visibility(variant, "hide lg:show-flex")} rounded-md text-muted icon-link`}
      aria-label="LinkedIn"
    >
      <LinkedinIcon />
    </Button>
  );
}

export function RssLink({ variant = "desktop" }: { variant?: Variant }) {
  return (
    <Button
      as="a"
      href="/rss.xml"
      className={`${visibility(variant, "hide lg:show-flex")} rounded-md text-muted icon-link`}
      aria-label="RSS feed"
    >
      <Rss size={18} aria-hidden="true" />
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

      <LinkedinLink variant={variant} />

      <RssLink variant={variant} />

      <Button
        as="a"
        href={SITE.cv}
        download
        className={`${visibility(variant, "hide md:show-flex")} btn-outline-accent gap-2 px-4 rounded-md`}
      >
        Download CV
        <Download size={15} strokeWidth={2} aria-hidden="true" />
      </Button>
    </Stack>
  );
}
