import { ArrowUp } from "lucide-react";

import { Footer, Stack, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../../lib/site";


/** The same footer on every page: who runs the site, where to find me, RSS and back to top. */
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
      <Text className="text-sm text-muted">© {year} {SITE.name}. Building in public.</Text>

      <Stack as="nav" aria-label="Elsewhere" direction="row" align="center" gap="4">
        <a className="footer-link text-sm" href={SITE.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a className="footer-link text-sm" href={SITE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a className="footer-link text-sm" href={`mailto:${SITE.email}`}>Email</a>
        <a className="footer-link text-sm" href="/rss.xml">RSS</a>
        <a className="footer-link footer-top" href="#top" aria-label="Back to top">
          <ArrowUp size={16} aria-hidden="true" />
        </a>
      </Stack>
    </Footer>
  );
}
