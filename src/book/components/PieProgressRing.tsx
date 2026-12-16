/**
 * Mathigon-inspired Clockwise Pie Progress Ring (20×20 SVG).
 * - Masks the vertical subway rail cleanly behind the circle.
 * - 0%: hollow ring; 0<p<1: clockwise pie wedge from 12 o'clock; 100%: emerald filled check!
 */
export function PieProgressRing({
  progress,
  isCurr,
  isLive,
}: {
  progress: number;
  isCurr: boolean;
  isLive: boolean;
}) {
  const p = Math.max(0, Math.min(1, progress));
  const isDone = p >= 0.999;
  const r = 5.6;
  const angle = p * Math.PI * 2;
  const ex = 10 + r * Math.sin(angle);
  const ey = 10 - r * Math.cos(angle);
  const largeArc = p > 0.5 ? 1 : 0;

  const ringStroke = isDone
    ? '#10b981'
    : isCurr
      ? '#4f46e5'
      : isLive
        ? '#9c968b'
        : '#d6d1c7';

  const maskFill = isCurr ? '#eef2ff' : '#fbfaf6';

  return (
    <svg viewBox="0 0 20 20" className="w-[20px] h-[20px] shrink-0 block" aria-hidden="true">
      <circle
        cx="10"
        cy="10"
        r="8.2"
        fill={isDone ? '#10b981' : maskFill}
        stroke={ringStroke}
        strokeWidth="1.9"
      />
      {isDone ? (
        <path
          d="M 6.4 10.2 L 8.9 12.7 L 13.9 7.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : p > 0.005 ? (
        <path
          d={`M 10 10 L 10 ${10 - r} A ${r} ${r} 0 ${largeArc} 1 ${ex.toFixed(2)} ${ey.toFixed(2)} Z`}
          fill={isCurr ? '#4f46e5' : '#6366f1'}
        />
      ) : null}
    </svg>
  );
}
