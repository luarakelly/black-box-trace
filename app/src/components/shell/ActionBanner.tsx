import { ArrowRight, type LucideIcon } from "lucide-react";

import { Card, Stack, Text } from "@luarakelly/intrinsic-ui";

import { Rising } from "./Rising";

type Props = { icon: LucideIcon; title: string; text: string; href: string; action: string };

/** One sentence and one button, the way to the next page. It looks like the InstallBanner, so all the banners are one family. */
export function ActionBanner({ icon: Icon, title, text, href, action }: Props) {
  return (
    <Card as="aside" direction="row" wrap="wrap" align="center" gap="5" className="install-banner action-banner">
      <span className="install-icon" aria-hidden="true">
        <Icon size={28} strokeWidth={1.5} />
      </span>
      <Stack gap="1" className="install-copy">
        <Text as="p" className="install-title"><Rising>{title}</Rising></Text>
        <Text className="text-body text-sm text-muted leading-relaxed">{text}</Text>
      </Stack>
      <a className="btn-accent btn-clay" href={href}>
        {action} <ArrowRight size={16} aria-hidden="true" />
      </a>
    </Card>
  );
}
