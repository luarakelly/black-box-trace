import { ArrowUp } from "lucide-react";

import { Button, Footer, Navigation, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../../lib/site";


/** The same footer on every page: who runs the site, where to find me and back to top. */
export function AppFooter() {
  const year = new Date().getFullYear();
  return (
    <Footer
      direction="row"
      align="center"
      justify="space-between"
      wrap="wrap"
      gap="4"
      className="site-footer font-mono px-4 py-4 border-t"
    >
      <Text className="text-sm text-muted">© {year} {SITE.owner} · {SITE.name}</Text>

      <Navigation aria-label="Elsewhere" gap="4">
        <Button as="a" className="footer-link text-sm" href={SITE.github} target="_blank" rel="noopener noreferrer">GitHub</Button>
        <Button as="a" className="footer-link text-sm" href={SITE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</Button>
        <Button as="a" className="footer-link footer-top" href="#top" aria-label="Back to top">
          <ArrowUp size={16} aria-hidden="true" />
        </Button>
      </Navigation>
    </Footer>
  );
}
