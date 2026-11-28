const points: [number, number][] = [
  [94, 0],
  [64, 7],
  [88, 14],
  [57, 21],
  [82, 28],
  [50, 35],
  [76, 42],
  [44, 49],
  [70, 56],
  [38, 63],
  [64, 70],
  [32, 77],
  [56, 84],
  [24, 91],
  [46, 96],
  [10, 100],
];

const vine = points.reduce((path, [x, y], index) => {
  if (index === 0) return `M ${x} ${y}`;
  const [previousX, previousY] = points[index - 1];
  const middleY = (previousY + y) / 2;
  return `${path} C ${previousX} ${middleY}, ${x} ${middleY}, ${x} ${y}`;
}, "");

const leaves = points.slice(0, -1).flatMap(([x1, y1], index) => {
  const [x2, y2] = points[index + 1];
  const middleX = (x1 + x2) / 2;
  const middleY = (y1 + y2) / 2;
  const angle = (Math.atan2((y2 - y1) * 8, (x2 - x1) * 12) * 180) / Math.PI;

  return [
    { x: middleX + 1.8, y: middleY - 0.6, rotation: angle - 40 },
    { x: middleX - 1.8, y: middleY + 0.9, rotation: angle + 40 },
  ];
});

export default function Creeper() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full text-paprish-500"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <path
        d={vine}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeOpacity="0.26"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      {leaves.map((leaf, index) => (
        <ellipse
          key={index}
          cx={leaf.x}
          cy={leaf.y}
          rx="0.55"
          ry="0.12"
          fill="currentColor"
          fillOpacity="0.2"
          transform={`rotate(${leaf.rotation} ${leaf.x} ${leaf.y})`}
        />
      ))}
    </svg>
  );
}
