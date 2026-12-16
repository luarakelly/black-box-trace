import { ArrowUp, Mail, Rss } from "lucide-react";

import { Footer, Stack, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../../lib/site";
import { GithubIcon, LinkedinIcon, PromptMark } from "../icons";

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
      <Stack direction="row" align="center" gap="3">
        <span className="text-accent" aria-hidden="true"><PromptMark size={20} /></span>
        <Text className="text-sm text-muted">© {year} Mursu Lab. Building in public.</Text>
      </Stack>

      <Stack as="nav" aria-label="Elsewhere" direction="row" align="center" gap="1">
        <a className="footer-link" href={SITE.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <GithubIcon size={17} />
        </a>
        <a className="footer-link" href={SITE.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <LinkedinIcon size={17} />
        </a>
        <a className="footer-link" href={`mailto:${SITE.email}`} aria-label="Email">
          <Mail size={17} aria-hidden="true" />
        </a>
        <a className="footer-link text-sm gap-2" href="/rss.xml">
          <Rss size={16} aria-hidden="true" /> RSS
        </a>
        <a className="footer-link footer-top" href="#top" aria-label="Back to top">
          <ArrowUp size={16} aria-hidden="true" />
        </a>
      </Stack>
    </Footer>
  );
}
