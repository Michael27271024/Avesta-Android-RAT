export default function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none">
      <defs>
        <linearGradient id="g" x1="32" y1="24" x2="224" y2="232" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2d2878" />
          <stop offset="1" stopColor="#7c5cf6" />
        </linearGradient>
      </defs>
      <path
        d="M64 28 L192 28 Q228 28 228 64 L228 192 Q228 228 192 228 L64 228 Q28 228 28 192 L28 64 Q28 28 64 28 Z"
        fill="url(#g)"
        stroke="rgba(180,170,255,0.55)"
        strokeWidth="6"
      />
      <text
        x="128"
        y="152"
        textAnchor="middle"
        fontFamily="Segoe UI, sans-serif"
        fontSize="104"
        fontWeight="700"
        fill="#ffffff"
      >
        AV
      </text>
    </svg>
  );
}
