import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/cart-context';
import type { Product } from '../types/api';
import { getAllActiveProducts } from '../api/client';
import { calculateTotals } from '../lib/money';
import { DELIVERY_RULE } from '../lib/storeConfig';
import { CartLineItem } from '../components/CartLineItem';
import { OrderSummary } from '../components/OrderSummary';
import { Reveal } from '../components/Reveal';
import {
  ALERT_ERROR,
  ASIDE_STACK,
  BTN_BLOCK,
  BTN_PRIMARY,
  CARD,
  CONTAINER,
  EYEBROW,
  LINK_MUTED,
  PAGE,
  SECTION_TITLE,
  TWO_COL_LAYOUT,
} from '../lib/ui';

export function CartPage() {
  const { state, setQuantity, removeFromCart } = useCart();
  const [products, setProducts] = useState<Record<number, Product> | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAllActiveProducts()
      .then((all) => {
        if (cancelled) return;
        const map: Record<number, Product> = {};
        for (const product of all) map[product.id] = product;
        setProducts(map);
      })
      .catch(() => {
        if (!cancelled) setProducts({});
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.lines.length === 0) {
    return (
      <section className={PAGE}>
        <div className={`${CONTAINER} pt-12`}>
          <div className={`${CARD} mx-auto max-w-[560px] px-6 py-14 text-center`}>
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <ShoppingBag size={28} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <h1 className="m-0 mb-2 font-display text-[2rem] font-semibold text-ink">
              Your cart is empty
            </h1>
            <p className="mx-auto mb-7 max-w-[24rem] text-[0.95rem] text-muted">
              Looks like you haven’t added any shoes yet. Explore the edit and find your next
              pair.
            </p>
            <Link to="/products" className={BTN_PRIMARY}>
              Browse the collection
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const resolved = products
    ? state.lines.flatMap((line) => {
        const product = products[line.product_id];
        if (!product || product.stock <= 0) return [];
        const sizes: (number | null)[] = product.sizes.length > 0 ? product.sizes : [null];
        if (!sizes.includes(line.size)) return [];
        return [{ line, product }];
      })
    : [];

  const totals = calculateTotals(
    resolved.map(({ line, product }) => ({ price: product.price, quantity: line.quantity })),
    DELIVERY_RULE,
  );
  const unavailable = products ? state.lines.length - resolved.length : 0;

  return (
    <section className={PAGE}>
      <div className={`${CONTAINER} pt-10`}>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={EYEBROW}>Your selection</p>
            <h1 className={`${SECTION_TITLE} m-0`}>Your cart</h1>
            {products ? (
              <p className="mt-2 mb-0 text-[0.9rem] text-muted">
                {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} across{' '}
                {totals.lineCount} {totals.lineCount === 1 ? 'line' : 'lines'}
              </p>
            ) : null}
          </div>
          <Link to="/products" className={LINK_MUTED}>
            <ArrowLeft size={15} aria-hidden="true" />
            Continue shopping
          </Link>
        </div>

        {products === null ? (
          <div className={`${CARD} space-y-4 p-6`} aria-label="Loading your cart">
            <div className="h-20 animate-pulse rounded-2xl bg-well" />
            <div className="h-20 animate-pulse rounded-2xl bg-well" />
          </div>
        ) : resolved.length === 0 ? (
          <div className={`${CARD} px-6 py-14 text-center`}>
            <h2 className="m-0 mb-2 font-display text-[1.6rem] font-semibold">
              These items are no longer available
            </h2>
            <p className="mx-auto mb-6 max-w-[26rem] text-[0.93rem] text-muted">
              Some pieces in your cart have sold out or changed. Browse the current collection to
              pick another pair.
            </p>
            <Link to="/products" className={BTN_PRIMARY}>
              Browse the collection
            </Link>
          </div>
        ) : (
          <Reveal>
            <div className={TWO_COL_LAYOUT}>
              <div className={`${CARD} px-5 sm:px-6`}>
                {unavailable > 0 ? (
                  <p className={`${ALERT_ERROR} mt-5 mb-0`}>
                    {unavailable} {unavailable === 1 ? 'item is' : 'items are'} no longer available
                    and {unavailable === 1 ? 'was' : 'were'} left out of your total.
                  </p>
                ) : null}
                {resolved.map(({ line, product }) => (
                  <CartLineItem
                    key={`${line.product_id}-${line.size ?? 'one'}`}
                    product={product}
                    size={line.size}
                    quantity={line.quantity}
                    onSetQuantity={(next) => setQuantity(line.product_id, line.size, next)}
                    onRemove={() => removeFromCart(line.product_id, line.size)}
                  />
                ))}
              </div>

              <aside className={ASIDE_STACK}>
                <OrderSummary
                  subtotalMinor={totals.subtotalMinor}
                  deliveryFeeMinor={totals.deliveryFeeMinor}
                  totalMinor={totals.totalMinor}
                  itemCount={totals.itemCount}
                  lineCount={totals.lineCount}
                />
                <Link to="/checkout" className={`${BTN_PRIMARY} ${BTN_BLOCK} py-3`}>
                  Proceed to checkout
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <p className="m-0 flex items-start gap-2 px-1 text-[0.8rem] leading-relaxed text-muted">
                  <ShieldCheck size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                  No online payment is taken here. Our team confirms every order personally before
                  delivery.
                </p>
                <Link to="/products" className={LINK_MUTED}>
                  <ArrowLeft size={15} aria-hidden="true" />
                  Continue shopping
                </Link>
              </aside>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
