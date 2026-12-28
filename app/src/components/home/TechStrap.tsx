import { Section, Text } from "@luarakelly/intrinsic-ui";

const TOOLS = ["React", "Node.js", "Python", "PostgreSQL", "Docker", "Git"];

/** Favorite tools: a strap across the whole page with the few tools I reach for first, side by side. */
export function TechStrap() {
  return (
    <Section className="tech" aria-labelledby="tech-tools">
      <div className="page-shell">
        <Text as="h2" id="tech-tools" className="section-heading">
          Favorite tools
        </Text>
      </div>
      <div className="strap strap-still">
        <ul>
          {TOOLS.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
    </Section>
  );
}
