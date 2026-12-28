import { ArrowUp, Mail, Monitor } from "lucide-react";

import { Button, Footer, Navigation, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../../lib/site";
import { GithubIcon, LinkedinIcon } from "../icons";

/** The same footer on every page: where to find me, who runs the site, and back to top. */
export function AppFooter() {
  const year = new Date().getFullYear();
  return (
    <Footer gap="4" className="site-footer font-mono px-4 py-4 border-t">
      <div className="footer-find">
        <Text as="h2" className="footer-title">Where to find me</Text>
        <Navigation aria-label="Where to find me" gap="4" wrap="wrap">
          <Button as="a" className="footer-link text-sm" href="/"><Monitor size={16} aria-hidden="true" /> Portfolio</Button>
          <Button as="a" className="footer-link text-sm" href={`mailto:${SITE.email}`}><Mail size={16} aria-hidden="true" /> Email</Button>
          <Button as="a" className="footer-link text-sm" href={SITE.linkedin} target="_blank" rel="noopener noreferrer"><LinkedinIcon size={16} /> LinkedIn</Button>
          <Button as="a" className="footer-link text-sm" href={SITE.github} target="_blank" rel="noopener noreferrer"><GithubIcon size={16} /> GitHub</Button>
        </Navigation>
      </div>
      <div className="footer-base">
        <Text className="text-sm text-muted">© {year} {SITE.owner} · {SITE.name}</Text>
        <Button as="a" className="footer-link footer-top" href="#top" aria-label="Back to top">
          <ArrowUp size={16} aria-hidden="true" />
        </Button>
      </div>
    </Footer>
  );
}
