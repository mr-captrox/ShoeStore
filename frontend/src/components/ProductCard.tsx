import { Link } from 'react-router-dom';
import type { Product } from '../types/api';
import { formatBDT } from '../lib/money';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const cover = product.images[0] ?? product.image;
  return (
    <Link
      to={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-[0.65rem] border border-line bg-card text-ink transition duration-150 hover:-translate-y-1 hover:border-line-hover hover:no-underline hover:shadow-card"
      aria-label={`View ${product.name} — ${formatBDT(product.price)}`}
    >
      <div className="h-[210px] overflow-hidden bg-well">
        {cover ? (
          <img
            src={cover}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-muted">
            ShoeStore
          </div>
        )}
      </div>
      <div className="px-[0.95rem] pt-[0.85rem] pb-4">
        <div className="mb-[0.2rem] text-[0.72rem] font-bold tracking-[0.1em] text-muted uppercase">
          {product.category.name}
        </div>
        <div className="mb-[0.3rem] text-[0.98rem] font-semibold">{product.name}</div>
        <div className="text-[1.05rem] font-bold text-accent">
          {formatBDT(product.price)}
          {product.stock === 0 ? (
            <span className="ml-[0.45rem] text-[0.78rem] font-semibold text-muted">Sold out</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
