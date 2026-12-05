import { CountUp } from "../lib/motion";

// Battery health: always the number, with a bar beside it (the requirements forbid a bar alone).
export function BatteryBar({ value, size = "sm" }: { value: number | null; size?: "sm" | "lg" }) {
  if (value === null) return <span className="text-[0.8125rem] text-muted">No battery</span>;
  if (size === "lg")
    return (
      <div>
        <div className="flex items-baseline gap-1">
          <span className="num text-[3.5rem] leading-none font-semibold tracking-[-0.025em]"><CountUp value={value} /></span>
          <span className="num text-2xl font-medium text-muted">%</span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-track" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label="Battery">
          <div className="grow-x h-full rounded-full bg-midnight" style={{ width: `${value}%` }} />
        </div>
      </div>
    );
  return (
    <span className="inline-flex items-center gap-2" aria-label={`Battery ${value}%`}>
      <span className="num text-[0.875rem] font-semibold">{value}%</span>
      <span className="h-1.5 w-12 overflow-hidden rounded-full bg-track">
        <span className="block h-full rounded-full bg-midnight" style={{ width: `${value}%` }} />
      </span>
    </span>
  );
}
