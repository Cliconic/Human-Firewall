/**
 * Original editorial illustration: a halftone profile with a network of
 * "decision" nodes where the brain would be. Pure SVG — no stock imagery.
 */
export function HalftoneHead({ className }: { className?: string }) {
  const nodes: [number, number][] = [
    [205, 120], [240, 95], [285, 105], [320, 135], [300, 175], [255, 160], [215, 180], [270, 205], [325, 200], [235, 140], [190, 155], [290, 140],
  ];
  const links: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 6], [6, 7], [7, 4], [4, 8], [8, 3], [9, 1], [9, 5], [10, 0], [10, 6], [11, 2], [11, 4], [9, 11],
  ];
  return (
    <svg viewBox="0 0 400 480" className={className} role="img" aria-label="Halftone illustration of a human profile with a network of connected nodes inside the head">
      <defs>
        <pattern id="ht-dots" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.25" fill="#15171a" />
        </pattern>
        <pattern id="ht-dots-lg" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="2.6" fill="#15171a" />
        </pattern>
        <linearGradient id="ht-fade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="ht-mask">
          <rect width="400" height="480" fill="url(#ht-fade)" />
        </mask>
        <clipPath id="ht-head">
          <path d="M250 40C170 30 105 80 95 160c-5 35 3 55-10 80-10 20-30 45-23 57 6 9 20 7 26 13 4 8-4 20 4 28 6 6 2 18 8 28 8 14 35 16 65 12 20-2 30 14 31 42l2 50h162c-15-50-25-90-15-140 15-60 30-100 25-160-8-80-50-122-120-130Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#ht-head)">
        <rect width="400" height="480" fill="url(#ht-dots)" mask="url(#ht-mask)" />
        <rect x="250" y="250" width="150" height="230" fill="url(#ht-dots-lg)" opacity="0.6" />
        <ellipse cx="258" cy="150" rx="105" ry="82" fill="#f3f0e7" />
        <ellipse cx="258" cy="150" rx="105" ry="82" fill="url(#ht-dots)" opacity="0.18" />
      </g>
      <path d="M250 40C170 30 105 80 95 160c-5 35 3 55-10 80-10 20-30 45-23 57 6 9 20 7 26 13 4 8-4 20 4 28 6 6 2 18 8 28 8 14 35 16 65 12 20-2 30 14 31 42l2 50" fill="none" stroke="#15171a" strokeWidth="1.5" />
      <g stroke="#ff6333" strokeWidth="1.2" opacity="0.9">
        {links.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={nodes[a]![0]} y1={nodes[a]![1]} x2={nodes[b]![0]} y2={nodes[b]![1]} />
        ))}
      </g>
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 5 ? 6 : 3.5} fill={i === 5 ? "#ff6333" : "#15171a"} />
      ))}
      <circle cx={255} cy={160} r={14} fill="none" stroke="#ff6333" strokeDasharray="3 3" />
    </svg>
  );
}
