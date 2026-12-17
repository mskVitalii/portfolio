/** Aurora field + grain + vignette behind the /ai page. Pure CSS, no JS:
 * the blobs drift via `ai-drift` and stop under prefers-reduced-motion. */
const BLOBS = [
  { top: "-18%", left: "-12%", color: "oklch(0.72 0.17 165)", delay: "0s" },
  { top: "-10%", left: "45%", color: "oklch(0.62 0.2 295)", delay: "-6s" },
  { top: "28%", left: "-20%", color: "oklch(0.66 0.16 240)", delay: "-12s" },
  { top: "48%", left: "55%", color: "oklch(0.76 0.14 60)", delay: "-3s" },
  { top: "72%", left: "-8%", color: "oklch(0.64 0.2 320)", delay: "-9s" },
  { top: "88%", left: "40%", color: "oklch(0.7 0.16 190)", delay: "-15s" },
];

export function AiAtmosphere() {
  return (
    <div aria-hidden className="ai-aurora">
      {BLOBS.map((b, i) => (
        <span
          key={i}
          className="ai-aurora__blob"
          style={{
            top: b.top,
            left: b.left,
            animationDelay: b.delay,
            background: `radial-gradient(circle at 50% 50%, ${b.color}, transparent 65%)`,
          }}
        />
      ))}
      <span className="ai-aurora__vignette" />
      <span className="ai-aurora__grain" />
    </div>
  );
}
