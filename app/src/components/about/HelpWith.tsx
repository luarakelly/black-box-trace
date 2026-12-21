import { Card, Collection, Section, Text } from "@luarakelly/intrinsic-ui";
import { BrainCircuit, Layers, Server } from "lucide-react";

const SERVICES = [
  {
    icon: <Layers size={22} aria-hidden="true" />,
    title: "Full-Stack Web Apps",
    description: "Responsive React & TypeScript frontends coupled with reliable, scalable backends.",
  },
  {
    icon: <Server size={22} aria-hidden="true" />,
    title: "APIs & Internal Tools",
    description: "Custom service integrations, database pipelines, and automation tools.",
  },
  {
    icon: <BrainCircuit size={22} aria-hidden="true" />,
    title: "Local AI Prototypes",
    description: "Local LLMs, embedding pipelines, and intelligent developer assistants.",
  },
];

/** What I can build for a team, as three cards. */
export function HelpWith() {
  return (
    <Section className="about-section" aria-labelledby="help-with">
      <Text as="h2" id="help-with" className="home-h2 section-heading">What I Can Help With</Text>
      <Collection minColumnWidth="min(100%, 15rem)" gap="4" className="about-cards">
        {SERVICES.map(({ icon, title, description }) => (
          <Card key={title} gap="3" className="about-card p-5">
            <span className="about-card-icon">{icon}</span>
            <Text as="h3" className="about-card-title">{title}</Text>
            <Text className="text-sm text-muted leading-relaxed">{description}</Text>
          </Card>
        ))}
      </Collection>
    </Section>
  );
}
