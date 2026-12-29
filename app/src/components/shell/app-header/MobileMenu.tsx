import type { RefObject } from "react";

import { Button, MenuSheet } from "@luarakelly/intrinsic-ui";

import { ArrowRight, Menu, X } from "lucide-react";

import { tr } from "../../../lib/i18n";
import { CvButton } from "./HeaderControls";

type Props = {
  navLinks: { href: string; label: string }[];
  isActive: (href: string) => boolean;
  /** the header the menu hangs from: its other buttons (language, theme) don't close the menu */
  header: RefObject<HTMLElement | null>;
};

/**
 * The menu on phones and tablets: the header itself opens downwards over its whole width and shows the links (intrinsic-ui's
 * MenuSheet). It hangs under the bar, so the page behind keeps its place. It closes with the button, Escape, a press outside
 * it, a followed link, or when the focus goes on into the page.
 */
export function MobileMenu({ navLinks, isActive, header }: Props) {
  return (
    <MenuSheet
      within={header}
      id="menu"
      openLabel={tr("Open menu")}
      closeLabel={tr("Close menu")}
      buttonClassName="md:hide"
      icon={<Menu size={26} aria-hidden="true" />}
      closeIcon={<X size={26} aria-hidden="true" />}
    >
      <nav aria-label={tr("Menu")}>
        {navLinks.map(({ href, label }) => (
          <Button key={href} as="a" href={href} aria-current={isActive(href) ? "page" : undefined} className="menu-link">
            {label} <ArrowRight size={20} aria-hidden="true" />
          </Button>
        ))}
      </nav>
      <div>
        <CvButton variant="mobile" />
      </div>
    </MenuSheet>
  );
}
