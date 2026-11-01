import { useMemo } from "react";

// Builds a wobbly closed loop, like one contour line on a trail map
function contour(cx, cy, radius, seed) {
  const steps = 96;
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * Math.PI * 2;
    const wobble =
      1 + 0.1 * Math.sin(3 * t + seed) + 0.06 * Math.sin(5 * t + seed * 1.7) + 0.03 * Math.sin(9 * t + seed * 0.6);
    const x = cx + Math.cos(t) * radius * wobble * 1.25;
    const y = cy + Math.sin(t) * radius * wobble;
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${points.join("L")}Z`;
}

export default function ContourArt({ className }) {
  const lines = useMemo(() => {
    const result = [];
    for (let i = 1; i <= 15; i += 1) result.push({ d: contour(300, 360, i * 26, 0.4), index: i % 5 === 0 });
    for (let i = 1; i <= 8; i += 1) result.push({ d: contour(540, 110, i * 22, 2.1), index: i % 4 === 0 });
    return result;
  }, []);

  return (
    <svg viewBox="0 0 600 720" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      {lines.map((line, i) => (
        <path
          key={i}
          d={line.d}
          fill="none"
          stroke="currentColor"
          strokeWidth={line.index ? 1.8 : 0.8}
          opacity={line.index ? 0.55 : 0.28}
        />
      ))}
    </svg>
  );
}
