import { Box, Check, Download } from "lucide-react";

import { Button, Card, Stack, Text, useInstallPWA, useToggle } from "@luarakelly/intrinsic-ui";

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
  // prompt: the browser can install it in one click · ios: Safari on iPhone/iPad, installed from the Share
  // menu · manual: other browsers, installed from their menu · installed: just installed
  const { status, install, isStandalone } = useInstallPWA();
  const [help, { toggle: toggleHelp }] = useToggle(false);

  if (isStandalone) return null;

  const onInstall = () => (status === "prompt" ? install() : toggleHelp());

  return (
    <Card as="section" direction="row" wrap="wrap" align="center" gap="5" className="install-banner" aria-labelledby="install-title">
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
        <Text as="p" className="install-notes font-mono text-xs">Free · No account · Works offline</Text>
      </Stack>
      <Stack gap="2" className="install-action">
        {status === "installed" ? (
          <Text as="p" className="install-done" role="status">
            <Check size={16} aria-hidden="true" /> Installed: find BlackBox with your apps.
          </Text>
        ) : (
          <Button
            onClick={onInstall}
            aria-expanded={status === "prompt" ? undefined : help}
            aria-controls={status === "prompt" ? undefined : "install-help"}
            className="btn-accent gap-2 px-5 rounded-md"
          >
            <Download size={16} aria-hidden="true" /> Install the app
          </Button>
        )}
        {help && status !== "prompt" && status !== "installed" && (
          <Text as="p" id="install-help" className="install-help text-xs" role="status">
            {HELP[status]}
          </Text>
        )}
      </Stack>
    </Card>
  );
}
