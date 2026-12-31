import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Product } from '../types/api';
import { formatBDT } from '../lib/money';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const cover = product.images[0] ?? product.image;
  const soldOut = product.stock <= 0;
  const lowStock = !soldOut && product.stock <= 5;

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-card text-ink shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:border-line-hover hover:no-underline hover:shadow-lift"
      aria-label={`View ${product.name} — ${formatBDT(product.price)}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-well">
        {cover ? (
          <img
            src={cover}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] ${
              soldOut ? 'opacity-55 grayscale-[35%]' : ''
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-muted">
            ShoeStore
          </div>
        )}

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <span className="rounded-full border border-white/60 bg-white/90 px-2.5 py-1 text-[0.66rem] font-bold tracking-[0.1em] text-ink uppercase backdrop-blur">
            {product.category.name}
          </span>
          {soldOut ? (
            <span className="rounded-full bg-ink/90 px-2.5 py-1 text-[0.66rem] font-bold tracking-[0.08em] text-white uppercase">
              Sold out
            </span>
          ) : lowStock ? (
            <span className="rounded-full bg-[#fff6e0] px-2.5 py-1 text-[0.66rem] font-bold tracking-[0.08em] text-[#9a6100] uppercase">
              {product.stock} left
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="m-0 font-sans text-[1rem] leading-snug font-semibold tracking-normal text-ink">
          {product.name}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <span className="font-display text-[1.28rem] leading-none font-bold text-ink">
            {formatBDT(product.price)}
          </span>
          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-well text-ink transition-all duration-300 group-hover:bg-accent group-hover:text-white">
            <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
