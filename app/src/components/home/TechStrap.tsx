import { Section, Text } from "@luarakelly/intrinsic-ui";

const TOOLS = ["React", "Node.js", "Python", "PostgreSQL", "Docker", "Git"];
// the list is short: it runs three times in each half, so a half is wider than any screen and the loop has no gap
const RUN = [...TOOLS, ...TOOLS, ...TOOLS];

/**
 * Favorite tools: a strap across the whole page with the tools I reach for first rolling along it, on one line (a
 * CSS animation over two copies of the list). It stops under the pointer; with reduced motion it stands still.
 */
export function TechStrap() {
  return (
    <Section className="tech" aria-labelledby="tech-tools">
      <div className="page-shell">
        <Text as="h2" id="tech-tools" className="section-heading">
          Favorite tools
        </Text>
      </div>
      <div className="strap">
        <div className="strap-roll">
          <ul>
            {RUN.map((t, i) => <li key={i} aria-hidden={i >= TOOLS.length || undefined}>{t}</li>)}
          </ul>
          {/* the second copy makes the loop seamless */}
          <ul aria-hidden="true">
            {RUN.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </div>
      </div>
    </Section>
  );
}
