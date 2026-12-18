import { ChartNoAxesColumnIncreasing, Code2, Cpu, Factory } from "lucide-react";

import { Collection, Stack, Text } from "@luarakelly/intrinsic-ui";

const AREAS = [
  { icon: Code2, label: "Full-Stack", sub: "React · TypeScript · Java" },
  { icon: Cpu, label: "AI & ML", sub: "Local models · RAG" },
  { icon: Factory, label: "Digital Twins", sub: "3D scanning · Industrial" },
  { icon: ChartNoAxesColumnIncreasing, label: "Predictive Maintenance", sub: "Telemetry · Fault detection" },
];

// Four columns when the strip is at least 78rem wide, two from 39rem, else one (the widest item,
// Predictive Maintenance, needs about 19.3rem on one line): never 3 + 1, and never so
// narrow that the labels wrap. Each clamp() is a switch: (limit - 100%) * 1000 is huge below the limit and
// negative above it.
const FOUR_TWO_ONE = "clamp(clamp(24.9%, (78rem - 100%) * 1000, 49.9%), (39rem - 100%) * 1000, 100%)";

/** What I'm focusing on right now. A Collection: four across when there is room, fewer when not. */
export function FocusAreas() {
  return (
    <Collection minColumnWidth={FOUR_TWO_ONE} gap="0" className="focus-areas py-4" aria-label="What I'm focusing on right now">
      {AREAS.map(({ icon: Icon, label, sub }) => (
        <Stack key={label} direction="row" align="center" gap="3" wrap="nowrap" className="focus-item px-4 py-3">
          <Icon className="text-accent no-shrink" size={30} strokeWidth={1.75} aria-hidden="true" />
          <Stack gap="1" className="min-w-0">
            <Text className="font-mono text-sm font-medium nowrap">{label}</Text>
            <Text className="font-mono text-xs text-muted nowrap">{sub}</Text>
          </Stack>
        </Stack>
      ))}
    </Collection>
  );
}
