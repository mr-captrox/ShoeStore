import type { Product } from '../types/api';
import { formatBDT, formatMinorUnits, toMinorUnits } from '../lib/money';
import { LINK_BUTTON } from '../lib/ui';
import { QuantityStepper } from './QuantityStepper';

interface CartLineItemProps {
  product: Product;
  size: number | null;
  quantity: number;
  onSetQuantity: (qty: number) => void;
  onRemove: () => void;
}

export function CartLineItem({
  product,
  size,
  quantity,
  onSetQuantity,
  onRemove,
}: CartLineItemProps) {
  const image = product.images[0] ?? product.image;
  const lineTotalMinor = toMinorUnits(product.price) * quantity;

  return (
    <div className="flex items-center gap-[0.9rem] border-b border-line py-4 last:border-b-0">
      {image ? (
        <img
          src={image}
          alt={product.name}
          className="h-[84px] w-[84px] flex-none basis-[84px] rounded-[0.5rem] bg-well object-cover"
        />
      ) : (
        <div
          className="block h-[84px] w-[84px] flex-none basis-[84px] rounded-[0.5rem] bg-well"
          aria-hidden="true"
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="font-bold">{product.name}</div>
        <div className="mt-[0.1rem] mb-[0.35rem] text-[0.82rem] text-muted">
          Size: {size ?? 'One size'} · {formatBDT(product.price)} each
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper
            quantity={quantity}
            maxStock={product.stock}
            minOrder={1}
            onChange={onSetQuantity}
          />
          <button type="button" className={LINK_BUTTON} onClick={onRemove}>
            Remove
          </button>
        </div>
      </div>
      <div className="ml-auto font-bold whitespace-nowrap">{formatMinorUnits(lineTotalMinor)}</div>
    </div>
  );
}
