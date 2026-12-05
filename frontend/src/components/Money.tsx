import { formatNumber } from "../lib/money";

// A VND amount: figures in mono, the currency a step smaller in the secondary ink (ui-spec §4).
export function Money({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span className={`num whitespace-nowrap ${className}`}>
      {formatNumber(value)}
      <span className="ml-[0.2em] text-[0.8em] font-medium text-muted">₫</span>
    </span>
  );
}
