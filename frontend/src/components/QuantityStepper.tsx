import { Minus, Plus } from "lucide-react";

export function QuantityStepper({
  value,
  onChange,
  max = 99,
  min = 1,
  disabled,
}: {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  min?: number;
  disabled?: boolean;
}) {
  return (
    <div className="inline-flex h-9 items-center rounded border border-line bg-white">
      <button
        type="button"
        aria-label="Decrease quantity"
        className="flex h-full w-9 items-center justify-center text-muted hover:text-brand disabled:opacity-40"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
      >
        <Minus size={14} />
      </button>
      <span className="w-9 text-center text-sm font-semibold">{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        className="flex h-full w-9 items-center justify-center text-muted hover:text-brand disabled:opacity-40"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
