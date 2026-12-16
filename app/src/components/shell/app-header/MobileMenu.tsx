import { Button, Dropdown, Navigation, Stack } from "@luarakelly/intrinsic-ui";

import { Menu } from "lucide-react";

import { HeaderControls } from "./HeaderControls";

type Props = {
  navLinks: {
    href: string;
    label: string;
  }[];

  githubUrl: string;
};

export function MobileMenu({
  navLinks,
  githubUrl,
}: Props) {
  return (
    <Dropdown
      align="right"
      className="md:hide"

      trigger={
        <Button className="md:hide" aria-label="Open menu">
          <Menu size={18} />
        </Button>
      }

      content={
        <Stack
          className="border rounded-md p-2"
          style={{ background: "var(--background)" }}
        >
          {/* "mobile": these controls are hidden from the header below md, so show them here */}
          <HeaderControls
            githubUrl={githubUrl}
            variant="mobile"
          />

          <Navigation direction="column" align="flex-start">
            {navLinks.map((link) => (
              <Button
                key={link.href}
                as="a"
                href={link.href}
              >
                {link.label}
              </Button>
            ))}
          </Navigation>
        </Stack>
      }
    />
  );
}