import { ChartNoAxesColumnIncreasing, Code2, Cpu, Factory } from "lucide-react";

import { Collection, Stack, Text } from "@luarakelly/intrinsic-ui";

const AREAS = [
  { icon: Code2, label: "Full-Stack Development", sub: "React, TypeScript, FastAPI, Java" },
  { icon: Cpu, label: "AI & Local LLMs", sub: "RAG, Ollama, on-device models" },
  { icon: Factory, label: "Industrial Digital Twins", sub: "3D scans, equipment data" },
  { icon: ChartNoAxesColumnIncreasing, label: "Predictive Maintenance", sub: "Explainable fault warnings" },
];

/** The four things I work on. A Collection: four across when there is room, fewer when not. */
export function FocusAreas() {
  return (
    <Collection minColumnWidth="min(100%, 14rem)" gap="0" className="focus-areas border-t border-b" aria-label="Focus areas">
      {AREAS.map(({ icon: Icon, label, sub }) => (
        <Stack key={label} direction="row" align="center" gap="4" wrap="nowrap" className="focus-item px-5 py-4">
          <Icon className="text-accent no-shrink" size={30} strokeWidth={1.5} aria-hidden="true" />
          <Stack gap="1">
            <Text className="text-sm font-medium">{label}</Text>
            <Text className="text-xs text-muted">{sub}</Text>
          </Stack>
        </Stack>
      ))}
    </Collection>
  );
}
