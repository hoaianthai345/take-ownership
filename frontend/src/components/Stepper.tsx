import { Minus, Plus } from "lucide-react";

export function Stepper({ value, min = 1, max, onChange, label = "Quantity" }: {
  value: number; min?: number; max: number; onChange: (v: number) => void; label?: string;
}) {
  return (
    <div className="inline-flex h-12 items-center rounded-full bg-page" role="group" aria-label={label}>
      <button type="button" className="grid size-12 place-items-center rounded-full hover:bg-track disabled:opacity-30"
        onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease">
        <Minus size={16} />
      </button>
      <span className="num w-8 text-center text-base font-semibold" aria-live="polite">{value}</span>
      <button type="button" className="grid size-12 place-items-center rounded-full hover:bg-track disabled:opacity-30"
        onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase">
        <Plus size={16} />
      </button>
    </div>
  );
}
