import { Collection, Stack, Text } from "@luarakelly/intrinsic-ui";

const AREAS = [
  { label: "Full-Stack", sub: ["React", "TypeScript", "Java"] },
  { label: "AI & ML", sub: ["Local models", "RAG"] },
  { label: "Digital Twins", sub: ["3D scanning", "Industrial"] },
  { label: "Predictive Maintenance", sub: ["Telemetry", "Fault detection"] },
];

// Always one row of four; the items reshape to fit (see .focus-areas in global.css).
const FOUR = "24.9%";

/**
 * What I'm focusing on right now, in one row at every width.
 */
export function FocusAreas() {
  return (
    <Collection minColumnWidth={FOUR} gap="0" className="focus-areas py-4" aria-label="What I'm focusing on right now">
      {AREAS.map(({ label, sub }) => (
        <Stack key={label} gap="1" className="focus-item px-4 py-3">
          <Text className="font-mono text-sm font-medium focus-label">{label}</Text>
          <Text className="font-mono text-xs text-muted focus-sub">
            {sub.map((part, i) => (
              <span key={part}>
                {i > 0 && <span className="focus-sep"> · </span>}
                <span className="focus-part">{part}</span>
              </span>
            ))}
          </Text>
        </Stack>
      ))}
    </Collection>
  );
}
