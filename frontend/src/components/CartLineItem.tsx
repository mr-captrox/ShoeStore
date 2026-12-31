import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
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
    <div className="flex flex-wrap items-center gap-4 border-b border-line py-5 first:pt-1 last:border-b-0 last:pb-1 sm:flex-nowrap">
      <Link
        to={`/products/${product.slug}`}
        className="block h-[92px] w-[92px] flex-none overflow-hidden rounded-2xl border border-line bg-well no-underline"
        aria-label={`View ${product.name}`}
      >
        {image ? (
          <img src={image} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center font-display text-muted">
            ShoeStore
          </span>
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <Link
            to={`/products/${product.slug}`}
            className="text-[0.98rem] font-bold text-ink no-underline hover:text-accent"
          >
            {product.name}
          </Link>
          <span className="rounded-full bg-well px-2 py-0.5 text-[0.7rem] font-bold tracking-wide text-muted uppercase">
            {product.category.name}
          </span>
        </div>
        <div className="mb-3 text-[0.82rem] text-muted">
          {size !== null ? `EU ${size}` : 'One size'} · {formatBDT(product.price)} each
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper
            quantity={quantity}
            maxStock={product.stock}
            minOrder={1}
            onChange={onSetQuantity}
          />
          <button type="button" className={LINK_BUTTON} onClick={onRemove}>
            <Trash2 size={14} aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>

      <div className="ml-auto font-display text-[1.2rem] font-bold whitespace-nowrap text-ink">
        {formatMinorUnits(lineTotalMinor)}
      </div>
    </div>
  );
}
