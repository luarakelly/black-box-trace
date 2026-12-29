import { useRef } from "react";

import { Button, Header, Navigation, Stack, Text, useElementSize } from "@luarakelly/intrinsic-ui";

import { Monitor } from "lucide-react";

import { SITE } from "../../../lib/site";
import { HeaderControls, LangToggle, ThemeToggle } from "./HeaderControls";
import { MobileMenu } from "./MobileMenu";
import { link, tr } from "../../../lib/i18n";

type Props = {
  /** the page's address without its language */
  currentPath: string;
};

const PAGES = [
  { href: "/services", label: "Services" },
  { href: "/blog", label: "Journal" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About me" },
];

export function AppHeader({ currentPath }: Props) {
  const navLinks = PAGES.map(({ href, label }) => ({ href: link(href), label: tr(label) }));
  const here = link(currentPath);

  function isActive(href: string) {
    return here.startsWith(href);
  }

  // Header publishes --sticky-top (its height, 0px while it is away) for things that stick under it.
  // --header-h is always its height: the scroll margin of headings an in-page link jumps to.
  const ref = useRef<HTMLElement>(null);
  useElementSize(ref, { cssVar: "--header-h" });

  return (
    // stays at the top; slides away while scrolling down and comes back on any scroll up
    <Header
      ref={ref}
      sticky
      hideOnScroll
      className="site-header font-mono text-sm border-b px-4 py-2 gap-4"
      direction="row"
      align="center"
      justify="space-between"
      wrap="wrap"
    >
      {/* LEFT / BRAND */}
      <Button as="a" href={link("/")} className="brand gap-3" aria-label={tr("My Workstation by Luara Silva, home")}>
        <Monitor className="text-accent" size={28} strokeWidth={1.6} aria-hidden="true" />
        {/* not an h1: each page has its own h1, a page should have exactly one */}
        <Text className="brand-name">
          {SITE.name} <span className="brand-by">{tr("by Luara Silva")}</span>
        </Text>
      </Button>

      {/* CENTER / NAV: the current page is green with an underline */}
      <Navigation className="hide md:show-flex">
        {navLinks.map(({ href, label }) => (
          <Button
            key={href}
            as="a"
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className="nav-link hide md:show-flex text-sm px-3 py-2"
          >
            {label}
            {isActive(href) && <span className="nav-line" />}
          </Button>
        ))}
      </Navigation>

      {/* RIGHT / ACTIONS */}
      <Stack direction="row" align="center" className="gap-2 shrink-0">
        <div className="hide md:show-flex">
          <HeaderControls path={currentPath} />
        </div>

        {/* on small screens these two are always there, at the left of the menu's button */}
        <div className="bar-controls">
          <LangToggle variant="mobile" path={currentPath} />
          <ThemeToggle variant="mobile" />
        </div>

        <MobileMenu navLinks={navLinks} isActive={isActive} header={ref} />
      </Stack>
    </Header>
  );
}
