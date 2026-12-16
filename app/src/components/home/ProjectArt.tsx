/**
 * Small illustrated previews for the featured project cards. They are drawn in SVG (no image
 * files) and always use a dark "screen" palette, like the mockup, in both themes.
 */

const G = "#34d399"; // bright green lines
const G2 = "#10b981";
const DIM = "rgba(52, 211, 153, 0.28)";

/** Isometric plant room: tanks, a pump skid and pipes, as a wireframe twin. */
function TwinArt() {
  // isometric box helper: x/y is the front-bottom corner
  const box = (x: number, y: number, w: number, d: number, h: number, key: string) => {
    const dx = w * 0.87, dy = w * 0.5, ex = d * 0.87, ey = d * 0.5;
    const top = `${x},${y - h} ${x + dx},${y - h - dy} ${x + dx - ex},${y - h - dy - ey} ${x - ex},${y - h - ey}`;
    const left = `${x},${y} ${x},${y - h} ${x - ex},${y - h - ey} ${x - ex},${y - ey}`;
    const right = `${x},${y} ${x + dx},${y - dy} ${x + dx},${y - h - dy} ${x},${y - h}`;
    return (
      <g key={key} stroke={G} strokeWidth="0.8">
        <polygon points={left} fill="rgba(16,185,129,0.10)" />
        <polygon points={right} fill="rgba(16,185,129,0.20)" />
        <polygon points={top} fill="rgba(52,211,153,0.30)" />
      </g>
    );
  };
  const tank = (cx: number, cy: number, r: number, h: number, key: string) => (
    <g key={key} stroke={G} strokeWidth="0.8">
      <path d={`M${cx - r},${cy} v${-h} a${r},${r * 0.5} 0 0 1 ${r * 2},0 v${h} a${r},${r * 0.5} 0 0 1 ${-r * 2},0`} fill="rgba(16,185,129,0.16)" />
      <ellipse cx={cx} cy={cy - h} rx={r} ry={r * 0.5} fill="rgba(52,211,153,0.32)" />
      {[0.33, 0.66].map((t) => (
        <path key={t} d={`M${cx - r},${cy - h * t} a${r},${r * 0.5} 0 0 0 ${r * 2},0`} fill="none" stroke={DIM} />
      ))}
    </g>
  );
  return (
    <svg viewBox="0 0 320 150" className="project-art" aria-hidden="true">
      {/* floor grid */}
      <g stroke={DIM} strokeWidth="0.5">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={`a${i}`} x1={20 + i * 24} y1={150} x2={20 + i * 24 + 130} y2={75} />
        ))}
        {Array.from({ length: 13 }, (_, i) => (
          <line key={`b${i}`} x1={300 - i * 24} y1={150} x2={300 - i * 24 - 130} y2={75} />
        ))}
      </g>
      {/* pipes */}
      <g stroke={G2} strokeWidth="2.2" fill="none" strokeLinecap="round">
        <path d="M96,96 L150,66 L210,100" />
        <path d="M118,112 L182,76" />
      </g>
      {tank(92, 118, 18, 46, "t1")}
      {tank(140, 96, 14, 36, "t2")}
      {box(178, 128, 34, 22, 20, "b1")}
      {tank(232, 110, 16, 52, "t3")}
      {box(250, 138, 26, 18, 14, "b2")}
      {/* equipment tags */}
      <g fontFamily="ui-monospace, monospace" fontSize="7" fill={G}>
        {[
          [70, 54, "TK-101"],
          [126, 50, "TK-102"],
          [216, 46, "TK-201"],
          [186, 92, "P-301"],
        ].map(([x, y, t]) => (
          <g key={t as string}>
            <rect x={x as number} y={(y as number) - 8} width="34" height="11" rx="2" fill="rgba(0,0,0,0.55)" stroke={G} strokeWidth="0.6" />
            <text x={(x as number) + 4} y={(y as number) + 0.5}>{t}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Component library: a code editor next to the rendered component grid. */
function LibraryArt() {
  const lines: [number, number, string][] = [
    [0, 46, G], [12, 70, "#93c5fd"], [12, 54, DIM], [24, 82, G], [24, 40, "#fbbf24"],
    [12, 30, DIM], [0, 20, G], [0, 0, ""], [0, 58, "#93c5fd"], [12, 76, DIM], [12, 48, G], [0, 18, DIM],
  ];
  return (
    <svg viewBox="0 0 320 150" className="project-art" aria-hidden="true">
      <rect x="18" y="16" width="160" height="122" rx="5" fill="rgba(0,0,0,0.35)" stroke={DIM} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={28 + i * 8} cy="25" r="2.2" fill={DIM} />
      ))}
      <g fontFamily="ui-monospace, monospace" fontSize="6" fill={DIM}>
        {lines.map((_, i) => (
          <text key={i} x="26" y={44 + i * 8}>{i + 1}</text>
        ))}
      </g>
      {lines.map(([indent, w, c], i) =>
        w ? <rect key={i} x={40 + indent} y={39 + i * 8} width={w} height="3.4" rx="1.5" fill={c} opacity="0.85" /> : null,
      )}
      {/* rendered layout primitives */}
      <g stroke={G} strokeWidth="0.8">
        <rect x="194" y="16" width="108" height="26" rx="4" fill="rgba(16,185,129,0.22)" />
        <rect x="194" y="50" width="50" height="40" rx="4" fill="rgba(16,185,129,0.12)" />
        <rect x="252" y="50" width="50" height="40" rx="4" fill="rgba(16,185,129,0.12)" />
        <rect x="194" y="98" width="32" height="40" rx="4" fill="rgba(16,185,129,0.08)" />
        <rect x="232" y="98" width="32" height="40" rx="4" fill="rgba(16,185,129,0.08)" />
        <rect x="270" y="98" width="32" height="40" rx="4" fill="rgba(16,185,129,0.08)" />
      </g>
      <g fill={G} opacity="0.75">
        <rect x="202" y="26" width="40" height="5" rx="2" />
        <rect x="202" y="60" width="28" height="4" rx="2" />
        <rect x="260" y="60" width="28" height="4" rx="2" />
      </g>
    </svg>
  );
}

/** Restaurant platform: order tickets moving across a live kitchen board. */
function RestaurantArt() {
  const cols = ["NEW", "COOKING", "READY"];
  const tickets = [[2, 1], [1, 2], [2]];
  return (
    <svg viewBox="0 0 320 150" className="project-art" aria-hidden="true">
      {cols.map((c, ci) => {
        const x = 20 + ci * 96;
        return (
          <g key={c}>
            <rect x={x} y="14" width="88" height="124" rx="5" fill="rgba(0,0,0,0.3)" stroke={DIM} />
            <text x={x + 8} y="28" fontFamily="ui-monospace, monospace" fontSize="7" fill={G}>{c}</text>
            <circle cx={x + 78} cy="25.5" r="2.5" fill={ci === 2 ? G : ci === 1 ? "#fbbf24" : "#93c5fd"} />
            {tickets[ci].map((n, ti) => (
              <g key={ti} transform={`translate(${x + 7} ${36 + ti * 50})`}>
                <rect width="74" height="44" rx="3" fill="rgba(16,185,129,0.14)" stroke={G} strokeWidth="0.7" />
                <rect x="6" y="7" width="30" height="4" rx="2" fill={G} />
                {Array.from({ length: n + 1 }, (_, li) => (
                  <rect key={li} x="6" y={16 + li * 7} width={56 - li * 12} height="3" rx="1.5" fill={DIM} />
                ))}
                <rect x="52" y="5" width="16" height="8" rx="2" fill="rgba(0,0,0,0.4)" stroke={DIM} strokeWidth="0.5" />
              </g>
            ))}
          </g>
        );
      })}
      {/* live update arrows */}
      <g stroke={G} strokeWidth="1.2" fill="none" strokeDasharray="3 3">
        <path d="M108,76 h8" />
        <path d="M204,76 h8" />
      </g>
    </svg>
  );
}

export const PROJECT_ART = { twin: TwinArt, layout: LibraryArt, restaurant: RestaurantArt };
