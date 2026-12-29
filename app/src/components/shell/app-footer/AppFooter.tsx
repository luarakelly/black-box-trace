import { ChevronUp } from "lucide-react";

import { Button, Footer, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../../lib/site";

const PLACES = [
  { name: "Portfolio", href: "/" }, // the site itself
  { name: "Email", href: `mailto:${SITE.email}` },
  { name: "LinkedIn", href: SITE.linkedin },
  { name: "GitHub", href: SITE.github },
  { name: "YouTube", href: SITE.youtube },
];

/**
 * The same footer on every page, in one line. First where to find me, first the portfolio itself (in the header only the logo
 * leads there); a place without an address yet is a button that says
 * "Coming soon" (ComingSoon, an island). Then who runs the site and back to top.
 */
export function AppFooter() {
  const year = new Date().getFullYear();
  return (
    <Footer className="site-footer">
      <div className="footer-find">
        <ul aria-label="Where to find me">
          {PLACES.map(({ name, href }) => (
            <li key={name}>
              {href ? (
                <a
                  className="footer-link text-sm"
                  href={href}
                  {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                >
                  {name}
                </a>
              ) : (
                <button type="button" className="footer-link text-sm" data-soon>
                  <span className="footer-soon"><span>{name}</span><span role="status" /></span>
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="footer-end">
        <Text className="text-sm text-muted">© {year} {SITE.owner} · {SITE.name}</Text>
        <Button as="a" className="footer-link footer-top" href="#top" aria-label="Back to top">
          <ChevronUp size={18} aria-hidden="true" />
        </Button>
      </div>
    </Footer>
  );
}
