import { Card, Collection, Section, Stack, StepItem, Steps, Text } from "@luarakelly/intrinsic-ui";
import { Mountain, Scissors } from "lucide-react";

const JOURNEY = [
  { year: "2021", title: "Started coding", description: "Began with vanilla JS. Built small projects and learned the basics. Transitioned into React." },
  { year: "2023", title: "Discovered backend", description: "Software development studies at Omnia. Learned networking, APIs, and server-side systems." },
  { year: "2025", title: "Systems mindset", description: "Deepened knowledge at Metropolia University. Software architecture, databases, and infrastructure." },
  { year: "2026", title: "Building in public", description: "Created Black Box Trace: The Lab. Documenting systems and building production tools." },
];

const HOBBIES = [
  {
    icon: <Scissors size={18} aria-hidden="true" />,
    title: "Sewing",
    description: "Sewing is similar to coding: following patterns, understanding structures, and assembling separate parts into a tangible whole.",
  },
  {
    icon: <Mountain size={18} aria-hidden="true" />,
    title: "Climbing",
    description: "Bouldering is a masterclass in problem-solving. Failure after failure teaches resilience, just like debugging software.",
  },
];

/** My path into software as a timeline, next to what I do away from the keyboard. */
export function JourneyAndHobbies() {
  return (
    <Collection minColumnWidth="min(100%, 22rem)" gap="7" className="about-section about-two-col">
      <Section className="about-col" aria-labelledby="my-journey">
        <Text as="h2" id="my-journey" className="home-h2 section-heading">My Journey</Text>
        <Steps className="timeline" connectorClassName="timeline-line">
          {JOURNEY.map((item, i) => (
            <StepItem
              key={item.year}
              label={<span className={i === JOURNEY.length - 1 ? "timeline-dot is-now" : "timeline-dot"} aria-hidden="true" />}
            >
              <Stack gap="1">
                <Text as="h3" className="timeline-title">{item.year} — {item.title}</Text>
                <Text className="text-sm text-muted leading-relaxed">{item.description}</Text>
              </Stack>
            </StepItem>
          ))}
        </Steps>
      </Section>

      <Section className="about-col" aria-labelledby="outside-terminal">
        <Text as="h2" id="outside-terminal" className="home-h2 section-heading">Outside the Terminal</Text>
        <Stack gap="4">
          {HOBBIES.map(({ icon, title, description }) => (
            <Card key={title} gap="2" className="about-card p-5">
              <Text as="h3" className="about-card-title hobby-title">
                <span className="about-card-icon">{icon}</span> {title}
              </Text>
              <Text className="text-sm text-muted leading-relaxed">{description}</Text>
            </Card>
          ))}
        </Stack>
      </Section>
    </Collection>
  );
}
