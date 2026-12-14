import { cn } from '../../utils/cn';

export interface ProgressRingProps {
  /** 0 to 100 */
  value: number;
  /** Diameter in px */
  size?: number;
  strokeWidth?: number;
  /** Tailwind stroke class for the filled arc */
  color: string;
  className?: string;
}

/** Circular percentage gauge with the value written in the middle. */
export function ProgressRing({ value, size = 128, strokeWidth = 12, color, className }: ProgressRingProps) {
  const percent = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className={cn('relative flex-shrink-0', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={strokeWidth} className="stroke-surface-200" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
          className={color}
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-bold text-surface-900"
        style={{ fontSize: size * 0.24 }}
      >
        {Math.round(value)}%
      </span>
    </div>
  );
}
