import { Collection, List, Section, Stack, Text } from "@luarakelly/intrinsic-ui";

const TECH = [
  { group: "Languages", items: ["Python", "SQL", "JavaScript", "Java", "TypeScript"] },
  { group: "Frameworks & Libraries", items: ["Node.js", "FastAPI", "Express", "React", "Astro"] },
  { group: "Databases", items: ["MySQL", "SQLite", "PostgreSQL", "Redis"] },
  { group: "Tools & Infrastructure", items: ["Docker", "Linux", "Git", "GitHub", "VS Code", "Postman", "SSE"] },
];

/** The languages and tools I work with, grouped, as small tags. */
export function TechAndTools() {
  return (
    <Section className="about-section about-tech" aria-labelledby="tech-tools">
      <Text as="h2" id="tech-tools" className="home-h2 section-heading">Tech &amp; Tools</Text>
      <Collection minColumnWidth="min(100%, 26rem)" gap="5" className="about-steps">
        {TECH.map(({ group, items }) => (
          <Stack key={group} gap="2">
            <Text as="h3" className="tech-group">{group}</Text>
            <List direction="row" className="tag-list">
              {items.map((item) => <li key={item} className="tech-tag">{item}</li>)}
            </List>
          </Stack>
        ))}
      </Collection>
    </Section>
  );
}
