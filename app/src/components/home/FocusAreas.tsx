import { ChartNoAxesColumnIncreasing, Code2, Cpu, Factory } from "lucide-react";

import { Collection, Section, Stack, Text } from "@luarakelly/intrinsic-ui";

const AREAS = [
  { icon: Code2, label: "Full-Stack", sub: "React · TypeScript · Java" },
  { icon: Cpu, label: "AI & ML", sub: "Local models · RAG" },
  { icon: Factory, label: "Digital Twins", sub: "3D scanning · Industrial" },
  { icon: ChartNoAxesColumnIncreasing, label: "Predictive Maintenance", sub: "Telemetry · Fault detection" },
];

/** What I'm focusing on right now. A Collection: four across when there is room, fewer when not. */
export function FocusAreas() {
  return (
    <Section aria-labelledby="focus-now" gap="3">
      <Text as="h2" id="focus-now" className="font-mono text-xs text-muted">
        What I&apos;m focusing on right now
      </Text>
      <Collection minColumnWidth="min(100%, 13rem)" gap="0" className="focus-areas">
        {AREAS.map(({ icon: Icon, label, sub }) => (
          <Stack key={label} direction="row" align="center" gap="4" wrap="nowrap" className="focus-item px-5 py-5">
            <Icon className="text-accent no-shrink" size={28} strokeWidth={1.5} aria-hidden="true" />
            <Stack gap="1">
              <Text className="font-mono text-sm font-medium">{label}</Text>
              <Text className="font-mono text-xs text-muted">{sub}</Text>
            </Stack>
          </Stack>
        ))}
      </Collection>
    </Section>
  );
}
