import { Minus, Plus } from 'lucide-react';
import { MAX_ORDER_QUANTITY } from '../lib/storeConfig';

interface QuantityStepperProps {
  quantity: number;
  maxStock: number | null;
  minOrder: number;
  onChange: (qty: number) => void;
  disabled?: boolean;
}

const STEPPER_BUTTON =
  'flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-line-strong bg-white text-ink transition-colors enabled:hover:border-accent enabled:hover:bg-accent-soft enabled:hover:text-accent disabled:cursor-not-allowed disabled:opacity-45';

export function QuantityStepper({
  quantity,
  maxStock,
  minOrder,
  onChange,
  disabled = false,
}: QuantityStepperProps) {
  const min = Math.max(1, minOrder);
  const max = Math.max(min, Math.min(maxStock ?? MAX_ORDER_QUANTITY, MAX_ORDER_QUANTITY));
  const decreaseDisabled = disabled || quantity <= min;
  const increaseDisabled = disabled || quantity >= max;

  const handleInput = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) return;
    onChange(Math.min(Math.max(parsed, min), max));
  };

  return (
    <div className="inline-flex items-center rounded-2xl border border-line bg-well/60 p-1">
      <button
        type="button"
        className={STEPPER_BUTTON}
        onClick={() => onChange(quantity - 1)}
        disabled={decreaseDisabled}
        aria-label="Decrease quantity"
      >
        <Minus size={15} strokeWidth={2.4} aria-hidden="true" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        className="mx-1.5 h-9 w-11 rounded-xl border border-line-strong bg-white text-center text-[0.95rem] font-bold text-ink [appearance:textfield] focus:border-accent focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        value={quantity}
        min={min}
        max={max}
        aria-label="Quantity"
        disabled={disabled}
        onChange={(event) => handleInput(event.target.value)}
      />
      <button
        type="button"
        className={STEPPER_BUTTON}
        onClick={() => onChange(quantity + 1)}
        disabled={increaseDisabled}
        aria-label="Increase quantity"
      >
        <Plus size={15} strokeWidth={2.4} aria-hidden="true" />
      </button>
    </div>
  );
}
