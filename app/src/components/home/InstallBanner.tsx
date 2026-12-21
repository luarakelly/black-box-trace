import { useEffect, useState } from "react";
import { Box, Check, Download } from "lucide-react";

import { Button, Stack, Text, useToggle } from "@luarakelly/intrinsic-ui";

/** The browser's install prompt (Chrome, Edge, Android), kept by BaseLayout when it fires. */
type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
declare global {
  interface Window {
    __installPrompt?: InstallPrompt | null;
  }
}

/**
 * prompt: the browser can install it in one click · ios: Safari on iPhone/iPad, installed from the Share menu
 * · manual: other browsers, installed from their menu · installed: running as the app, or just installed.
 */
type Mode = "prompt" | "ios" | "manual" | "installed";

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); // iPadOS reports itself as a Mac

const HELP: Record<"ios" | "manual", string> = {
  ios: "In Safari, tap the Share button, then “Add to Home Screen”.",
  manual: "Open your browser's menu and choose “Install app” (Chrome, Edge) or “Add to Dock” (Safari on a Mac).",
};

/**
 * Home page banner: install the site as an app, to follow how the projects evolve and read the articles.
 * The button opens the browser's install prompt; where there is none, it explains how to install.
 * Hidden when the site is already running as the app.
 */
export function InstallBanner() {
  const [mode, setMode] = useState<Mode>("manual");
  const [inApp, setInApp] = useState(false);
  const [help, { toggle: toggleHelp }] = useToggle(false);

  useEffect(() => {
    if (isStandalone()) {
      setInApp(true);
      return;
    }
    const sync = () => setMode(window.__installPrompt ? "prompt" : isIos() ? "ios" : "manual");
    const installed = () => setMode("installed");
    sync();
    window.addEventListener("lab:installable", sync);
    window.addEventListener("lab:installed", installed);
    return () => {
      window.removeEventListener("lab:installable", sync);
      window.removeEventListener("lab:installed", installed);
    };
  }, []);

  if (inApp) return null;

  const install = async () => {
    const prompt = window.__installPrompt;
    if (!prompt) {
      toggleHelp();
      return;
    }
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    window.__installPrompt = null; // a prompt can only be shown once
    setMode(outcome === "accepted" ? "installed" : isIos() ? "ios" : "manual");
  };

  return (
    <section className="install-banner mt-7" aria-labelledby="install-title">
      {/* the app icon, drawn as a solid black tile so the banner's green glow never shows through it */}
      <span className="install-icon" aria-hidden="true">
        <Box size={34} strokeWidth={1.6} />
      </span>
      <Stack gap="2" className="install-copy">
        <Text as="h2" id="install-title" className="install-title">
          Take the Lab with you<span className="text-accent">.</span>
        </Text>
        <Text className="text-body text-sm text-muted leading-relaxed">
          Install Black Box Trace as an app to follow how the projects evolve and read the articles, one tap
          from your home screen. Pages you've opened stay available offline.
        </Text>
        <p className="install-notes font-mono text-xs">Free · No account · Works offline</p>
      </Stack>
      <Stack gap="2" className="install-action">
        {mode === "installed" ? (
          <p className="install-done" role="status">
            <Check size={16} aria-hidden="true" /> Installed: find BlackBox with your apps.
          </p>
        ) : (
          <Button
            onClick={install}
            aria-expanded={mode === "prompt" ? undefined : help}
            aria-controls={mode === "prompt" ? undefined : "install-help"}
            className="btn-accent gap-2 px-5 rounded-md"
          >
            <Download size={16} aria-hidden="true" /> Install the app
          </Button>
        )}
        {help && mode !== "prompt" && mode !== "installed" && (
          <p id="install-help" className="install-help text-xs" role="status">
            {HELP[mode]}
          </p>
        )}
      </Stack>
    </section>
  );
}
