import { progressOf } from "../lib/time";

export function TimerRing({
  totalMs,
  remainingMs,
  color,
  size = 76,
  stroke = 7,
  running,
}: {
  totalMs: number;
  remainingMs: number;
  color: string;
  size?: number;
  stroke?: number;
  running: boolean;
}) {
  const p = progressOf(totalMs, remainingMs);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const urgent = remainingMs <= 10_000 && running;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className={`-rotate-90 ${running && !urgent ? "" : ""}`}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#26262d" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={urgent ? "#ff4d4d" : color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - p)}
          style={{
            transition: "stroke-dashoffset .25s linear, stroke .3s",
            filter: `drop-shadow(0 0 8px ${urgent ? "#ff4d4d66" : color + "55"})`,
          }}
          className={urgent ? "animate-pulse-ring" : undefined}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="tabular text-[13px] font-bold text-white">
          {Math.round(p * 100)}%
        </span>
      </div>
    </div>
  );
}
