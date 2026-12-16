import { ChartNoAxesColumnIncreasing, Code2, Cpu, Factory } from "lucide-react";

import { Collection, Stack, Text } from "@luarakelly/intrinsic-ui";

const AREAS = [
  { icon: Code2, label: "Full-Stack", sub: "React · TypeScript · Java" },
  { icon: Cpu, label: "AI & ML", sub: "Local models · RAG" },
  { icon: Factory, label: "Digital Twins", sub: "3D scanning · Industrial" },
  { icon: ChartNoAxesColumnIncreasing, label: "Predictive Maintenance", sub: "Telemetry · Fault detection" },
];

/** The four things I work on. A Collection: four across when there is room, fewer when not. */
export function FocusAreas() {
  return (
    <Collection minColumnWidth="min(100%, 13rem)" gap="0" className="focus-areas" aria-label="Focus areas">
      {AREAS.map(({ icon: Icon, label, sub }) => (
        <Stack key={label} direction="row" align="center" gap="4" wrap="nowrap" className="focus-item px-5 py-5">
          <Icon className="text-accent no-shrink" size={30} strokeWidth={1.5} aria-hidden="true" />
          <Stack gap="1">
            <Text className="text-sm font-semibold font-mono">{label}</Text>
            <Text className="text-xs text-muted font-mono">{sub}</Text>
          </Stack>
        </Stack>
      ))}
    </Collection>
  );
}
