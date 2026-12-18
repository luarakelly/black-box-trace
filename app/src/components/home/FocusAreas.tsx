import { Code2, Cpu, Factory } from "lucide-react";

import { Collection, Stack, Text } from "@luarakelly/intrinsic-ui";

const AREAS = [
  { icon: Code2, label: "Full-Stack", sub: "React · TypeScript · Java" },
  { icon: Cpu, label: "AI & ML", sub: "Local models · RAG" },
  { icon: Factory, label: "Digital Twins", sub: "3D scanning · Industrial" },
];

// Three columns when the strip is at least 57rem wide, else one (never 2 + 1). Each item needs about
// 19rem on one line. The clamp() is a switch: (57rem - 100%) * 1000 is huge below 57rem, negative above.
const THREE_OR_ONE = "clamp(33.2%, (57rem - 100%) * 1000, 100%)";

/** What I'm focusing on right now. A Collection: three across when there is room, else one per row. */
export function FocusAreas() {
  return (
    <Collection minColumnWidth={THREE_OR_ONE} gap="0" className="focus-areas py-4" aria-label="What I'm focusing on right now">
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
