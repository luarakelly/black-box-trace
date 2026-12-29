import { Section, Text } from "@luarakelly/intrinsic-ui";
import { tr } from "../../lib/i18n";

/** only the core, six of them; the whole list is on the About me page (About.tsx, TOOLS) */
const FAVORITES = ["React", "Node.js", "Python", "PostgreSQL", "Docker", "Git"];

const COPIES = 4; // an even number, wide enough together for any screen: the strap rolls by half of them

/**
 * Favorite tools, right after the introduction and before the work itself: a title and a green strap across the
 * whole page with the names rolling in it (a CSS animation). It stops under the pointer; with reduced motion it is
 * one plain row. StrapSpeed, an island, makes it roll faster while the page scrolls.
 */
export function ToolsStrap() {
  return (
    <Section className="tech" aria-labelledby="tools">
      <div className="page-shell tech-title">
        <Text as="h2" id="tools" className="section-heading">{tr("Favorite tools")}</Text>
      </div>
      <div className="strap">
        <div className="strap-roll" data-strap>
          {Array.from({ length: COPIES }, (_, i) => (
            <ul key={i} aria-hidden={i > 0 || undefined}>
              {FAVORITES.map((t) => <li key={t}>{t}</li>)}
            </ul>
          ))}
        </div>
      </div>
    </Section>
  );
}
