import { Section, Text } from "@luarakelly/intrinsic-ui";

const TECH = [
  "Python", "TypeScript", "React", "FastAPI", "Node.js", "PostgreSQL", "Docker", "Astro", "Java", "JavaScript",
  "SQL", "Express", "Redis", "SQLite", "MySQL", "Linux", "Git", "GitHub", "VS Code", "Postman", "SSE",
];

/**
 * Tech & Tools: a strap across the whole page with the names rolling in it (a CSS animation over two copies
 * of the list). It stops under the pointer; with reduced motion it is a plain wrapped list. StrapSpeed, an
 * island, makes it roll faster while the page scrolls.
 */
export function TechStrap() {
  return (
    <Section className="tech" aria-labelledby="tech-tools">
      <div className="page-shell">
        <Text as="h2" id="tech-tools" className="section-heading">
          Tech &amp; Tools
        </Text>
      </div>
      <div className="strap">
        <div className="strap-roll" data-strap>
          <ul>
            {TECH.map((t) => <li key={t}>{t}</li>)}
          </ul>
          {/* the second copy makes the loop seamless */}
          <ul aria-hidden="true">
            {TECH.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </div>
    </Section>
  );
}
