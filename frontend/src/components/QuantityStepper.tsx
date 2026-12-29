import { MAX_ORDER_QUANTITY } from '../lib/storeConfig';

interface QuantityStepperProps {
  quantity: number;
  maxStock: number | null;
  minOrder: number;
  onChange: (qty: number) => void;
  disabled?: boolean;
}

const STEPPER_BUTTON =
  'h-[2.15rem] w-[2.15rem] cursor-pointer rounded-[0.3rem] border border-line-strong bg-quantity text-[1.05rem] leading-none text-ink enabled:hover:border-accent enabled:hover:text-accent disabled:cursor-not-allowed disabled:opacity-45';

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
    <div className="inline-flex items-center">
      <button
        type="button"
        className={STEPPER_BUTTON}
        onClick={() => onChange(quantity - 1)}
        disabled={decreaseDisabled}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        className="mx-[0.35rem] h-[2.15rem] w-12 rounded-[0.3rem] border border-line-strong bg-white text-center font-semibold text-ink [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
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
        +
      </button>
    </div>
  );
}
