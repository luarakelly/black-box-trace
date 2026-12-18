import { Code2, Cpu, Factory, Gauge } from "lucide-react";

import { Collection, Stack, Text } from "@luarakelly/intrinsic-ui";

const AREAS = [
  { icon: Code2, label: "Full-Stack", sub: ["React", "TypeScript", "Java"] },
  { icon: Cpu, label: "AI & ML", sub: ["Local models", "RAG"] },
  { icon: Factory, label: "Digital Twins", sub: ["3D scanning", "Industrial"] },
  { icon: Gauge, label: "Cost Efficiency", sub: ["Cloud vs local", "Production"] },
];

// Four columns when the strip is at least 78rem wide (each item needs about 19.3rem on one line), else two:
// never more than two rows. The clamp() is a switch: (78rem - 100%) * 1000 is huge below 78rem, negative above.
const FOUR_OR_TWO = "clamp(24.9%, (78rem - 100%) * 1000, 49.9%)";

/**
 * What I'm focusing on right now. In a narrow strip (two columns on a phone) each item puts its icon on top
 * and its keywords on separate lines, so nothing wraps in the middle of a phrase.
 */
export function FocusAreas() {
  return (
    <Collection minColumnWidth={FOUR_OR_TWO} gap="0" className="focus-areas py-4" aria-label="What I'm focusing on right now">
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
