import { Collection, Section, Stack, Text } from "@luarakelly/intrinsic-ui";

const STEPS = [
  { title: "Discovery & Scope", description: "Understanding your problem, exploring feasibility, and scoping out the simplest MVP." },
  { title: "Build & Iterate", description: "Weekly demos, transparent updates, and continuous integration." },
  { title: "Handover & Docs", description: "Clean code, deployment setup, and straightforward documentation." },
];

/** How a project with me runs, in three numbered steps. */
export function HowIWork() {
  return (
    <Section className="about-section" aria-labelledby="how-i-work">
      <Text as="h2" id="how-i-work" className="home-h2 section-heading">How I Work</Text>
      <Collection minColumnWidth="min(100%, 15rem)" gap="5" className="about-steps">
        {STEPS.map(({ title, description }, i) => (
          <Stack key={title} gap="2">
            <Text as="h3" className="about-card-title">
              <span className="about-step-num">{String(i + 1).padStart(2, "0")}</span> {title}
            </Text>
            <Text className="text-sm text-muted leading-relaxed">{description}</Text>
          </Stack>
        ))}
      </Collection>
    </Section>
  );
}
