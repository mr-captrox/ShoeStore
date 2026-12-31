import type { Product } from '../types/api';

interface SizeSelectorProps {
  product: Product;
  selectedSize: number | null;
  onSelectSize: (size: number | null) => void;
}

export function SizeSelector({ product, selectedSize, onSelectSize }: SizeSelectorProps) {
  const sizes = product.sizes.length > 0 ? product.sizes : [null];
  const placeholder = sizes[0] === null ? 'One size' : '';

  return (
    <fieldset className="m-0 mb-1 border-0 p-0" aria-label="Size">
      <legend className="mb-2 flex flex-wrap items-center gap-2 p-0 text-[0.85rem] font-bold text-ink">
        Select size
        <span className="text-[0.76rem] font-medium text-muted">EU</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => {
          const active = selectedSize === size;
          return (
            <button
              key={String(size ?? 'one-size')}
              type="button"
              className={`inline-flex min-w-[3.1rem] cursor-pointer items-center justify-center rounded-xl border px-3.5 py-2 text-[0.88rem] font-bold transition-all duration-200 ${
                active
                  ? 'border-accent bg-accent text-white shadow-[0_12px_22px_-14px_rgba(211,84,0,0.95)]'
                  : 'border-line-strong bg-white text-ink hover:-translate-y-0.5 hover:border-accent hover:text-accent'
              }`}
              onClick={() => onSelectSize(size)}
              aria-pressed={active}
            >
              {size === null ? placeholder : size}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
