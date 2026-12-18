import { Code2, Cpu, Factory, Gauge } from "lucide-react";

import { Collection, Stack, Text } from "@luarakelly/intrinsic-ui";

const AREAS = [
  { icon: Code2, label: "Full-Stack", sub: ["React", "TypeScript", "Java"] },
  { icon: Cpu, label: "AI & ML", sub: ["Local models", "RAG"] },
  { icon: Factory, label: "Digital Twins", sub: ["3D scanning", "Industrial"] },
  { icon: Gauge, label: "Cost Efficiency", sub: ["Cloud vs local", "Production"] },
];

// Always one row of four; the items reshape to fit (see .focus-areas in global.css).
const FOUR = "24.9%";

/**
 * What I'm focusing on right now, in one row at every width.
 */
export function FocusAreas() {
  return (
    <Collection minColumnWidth={FOUR} gap="0" className="focus-areas py-4" aria-label="What I'm focusing on right now">
      {AREAS.map(({ icon: Icon, label, sub }) => (
        <Stack key={label} direction="row" align="center" gap="3" wrap="nowrap" className="focus-item px-4 py-3">
          <Icon className="text-accent no-shrink" size={30} strokeWidth={1.75} aria-hidden="true" />
          <Stack gap="1" className="min-w-0">
            <Text className="font-mono text-sm font-medium nowrap">{label}</Text>
            <Text className="font-mono text-xs text-muted focus-sub">
              {sub.map((part, i) => (
                <span key={part}>
                  {i > 0 && <span className="focus-sep"> · </span>}
                  <span className="focus-part">{part}</span>
                </span>
              ))}
            </Text>
          </Stack>
        </Stack>
      ))}
    </Collection>
  );
}
