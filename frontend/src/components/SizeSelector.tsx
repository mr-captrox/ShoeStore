import type { Product } from '../types/api';

interface SizeSelectorProps {
  product: Product;
  selectedSize: number | null;
  onSelectSize: (size: number | null) => void;
}

export function SizeSelector({ product, selectedSize, onSelectSize }: SizeSelectorProps) {
  const sizes = product.sizes.length > 0 ? product.sizes : [null];
  const placeholder = sizes[0] === null ? 'one-size' : '';

  return (
    <fieldset className="m-0 mb-4 border-0 p-0" aria-label="Size">
      <legend className="mb-[0.45rem] block p-0 text-[0.85rem] font-bold">Size</legend>
      {sizes.map((size) => (
        <button
          key={String(size ?? 'one-size')}
          type="button"
          className={`mr-[0.4rem] mb-[0.4rem] inline-block cursor-pointer rounded-[0.35rem] border px-[0.8rem] py-[0.4rem] text-[0.88rem] font-semibold transition duration-150 ${
            selectedSize === size
              ? 'border-accent bg-accent-soft text-accent'
              : 'border-line bg-white text-ink hover:border-accent'
          }`}
          onClick={() => onSelectSize(size)}
          aria-pressed={selectedSize === size}
        >
          {size === null ? placeholder : size}
        </button>
      ))}
    </fieldset>
  );
}
