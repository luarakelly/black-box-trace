import { Check, MonitorSmartphone } from "lucide-react";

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
    <Card as="section" direction="row" wrap="wrap" align="center" gap="5" className="banner" data-tone="green" aria-labelledby="install-title">
      {/* the app icon */}
      <span className="banner-icon" aria-hidden="true">
        <MonitorSmartphone size={30} strokeWidth={1.6} />
      </span>
      <Stack gap="2" className="banner-copy">
        <Text as="h2" id="install-title" className="banner-title">
          Take my workstation with you.
        </Text>
        <Text className="text-body text-sm text-muted leading-relaxed">
          Follow my projects and articles from your home screen, also offline. Free, no account.
        </Text>
      </Stack>
      <Stack gap="2" className="banner-action">
        {status === "installed" ? (
          <Text as="p" className="install-done" role="status">
            <Check size={16} aria-hidden="true" /> Installed: find Workstation with your apps.
          </Text>
        ) : (
          <Button
            onClick={onInstall}
            aria-expanded={status === "prompt" ? undefined : help}
            aria-controls={status === "prompt" ? undefined : "install-help"}
            className="btn-cta banner-btn"
          >
            Install the app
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
