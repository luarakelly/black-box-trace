import { Check, MonitorSmartphone } from "lucide-react";

import { Button, Card, Stack, Text, useInstallPWA, useToggle } from "@luarakelly/intrinsic-ui";

import { Rising } from "../shell/Rising";
import { tr } from "../../lib/i18n";

const HELP: Record<"ios" | "manual", string> = {
  ios: "In Safari, tap the Share button, then “Add to Home Screen”.",
  manual: "Open your browser's menu and choose “Install app” (Chrome, Edge) or “Add to Dock” (Safari on a Mac).",
};

/**
 * On the portfolio and under the journal: install the site as an app, to follow how the projects evolve and read the articles.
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
      {/* the app icon */}
      <span className="install-icon" aria-hidden="true">
        <MonitorSmartphone size={28} strokeWidth={1.5} />
      </span>
      <Stack gap="1" className="install-copy">
        <Text as="h2" id="install-title" className="install-title">
          <Rising>{tr("Take my workstation with you.")}</Rising>
        </Text>
        <Text className="text-body text-sm text-muted leading-relaxed">
          {tr("Follow my projects and articles from your home screen, also offline. Free, no account.")}
        </Text>
      </Stack>
      <Stack gap="2" className="install-action">
        {status === "installed" ? (
          <Text as="p" className="install-done" role="status">
            <Check size={16} aria-hidden="true" /> {tr("Installed: find Workstation with your apps.")}
          </Text>
        ) : (
          <Button
            onClick={onInstall}
            aria-expanded={status === "prompt" ? undefined : help}
            aria-controls={status === "prompt" ? undefined : "install-help"}
            className="btn-accent btn-clay"
          >
            {tr("Install the app")}
          </Button>
        )}
        {help && status !== "prompt" && status !== "installed" && (
          <Text as="p" id="install-help" className="install-help text-xs" role="status">
            {tr(HELP[status])}
          </Text>
        )}
      </Stack>
    </Card>
  );
}
