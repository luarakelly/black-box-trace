import { Button, Header, Navigation, Stack, Text } from "@luarakelly/intrinsic-ui";

import { FlaskConical } from "lucide-react";

import { SITE } from "../../../lib/site";
import { HeaderControls } from "./HeaderControls";
import { MobileMenu } from "./MobileMenu";

type Props = {
  currentPath: string;
};

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/blog", label: "Blog" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
];

export function AppHeader({ currentPath }: Props) {
  function isActive(href: string) {
    if (href === "/") return currentPath === "/";
    return currentPath.startsWith(href);
  }

  return (
    <Header
      id="top"
      className="site-header font-mono text-sm border-b px-4 py-2 gap-4"
      direction="row"
      align="center"
      justify="space-between"
      wrap="wrap"
    >
      {/* LEFT / BRAND */}
      <Button as="a" href="/" className="brand gap-3" aria-label="Mursu Lab, home">
        <FlaskConical className="text-accent" size={28} strokeWidth={1.75} aria-hidden="true" />
        {/* not an h1: each page has its own h1, a page should have exactly one */}
        <Text className="text-lg font-semibold brand-name">MURSU LAB</Text>
      </Button>

      {/* CENTER / NAV: the current page is green with an underline */}
      <Navigation className="hide md:show-flex">
        {navLinks.map(({ href, label }) => (
          <Button
            key={href}
            as="a"
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className="nav-link hide md:show-flex text-sm px-3 py-2 font-mono"
          >
            {label}
          </Button>
        ))}
      </Navigation>

      {/* RIGHT / ACTIONS */}
      <Stack direction="row" align="center" className="gap-2 shrink-0">
        <div className="hide md:show-flex">
          <HeaderControls githubUrl={SITE.github} />
        </div>

        <MobileMenu navLinks={navLinks} githubUrl={SITE.github} />
      </Stack>
    </Header>
  );
}
