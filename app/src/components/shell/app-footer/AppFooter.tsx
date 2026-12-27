import { ChevronUp } from "lucide-react";

import { Button, Footer, Navigation, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../../lib/site";

/** The same footer on every page, on one row: where to find me, who runs the site, and back to top. */
export function AppFooter() {
  const year = new Date().getFullYear();
  return (
    <Footer className="site-footer px-4">
      <div className="footer-find">
        <Text as="h2" className="footer-title">Where to find me</Text>
        <Navigation aria-label="Where to find me" gap="1" wrap="wrap">
          <Button as="a" className="footer-link" href="/">Portfolio</Button>
          <Button as="a" className="footer-link" href={`mailto:${SITE.email}`}>Email</Button>
          <Button as="a" className="footer-link" href={SITE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</Button>
          <Button as="a" className="footer-link" href={SITE.github} target="_blank" rel="noopener noreferrer">GitHub</Button>
          {SITE.youtube && (
            <Button as="a" className="footer-link" href={SITE.youtube} target="_blank" rel="noopener noreferrer">YouTube</Button>
          )}
        </Navigation>
      </div>
      <div className="footer-base">
        <Text className="text-muted">© {year} {SITE.owner} · {SITE.name}</Text>
        <Button as="a" className="footer-link footer-top" href="#top" aria-label="Back to top">
          <ChevronUp size={18} aria-hidden="true" />
        </Button>
      </div>
    </Footer>
  );
}
