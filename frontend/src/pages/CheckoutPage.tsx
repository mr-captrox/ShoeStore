import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/cart-context';
import type { Product } from '../types/api';
import { getAllActiveProducts } from '../api/client';
import { calculateTotals } from '../lib/money';
import { DELIVERY_RULE } from '../lib/storeConfig';
import { CheckoutForm } from '../components/CheckoutForm';
import { OrderSummary } from '../components/OrderSummary';
import {
  ALERT_ERROR,
  ASIDE_STACK,
  BTN_PRIMARY,
  CARD,
  CART_EMPTY,
  CONTAINER,
  EMPTY_HEADING,
  EMPTY_TEXT,
  LINK_MUTED,
  PAGE,
  SECTION_TITLE,
  TWO_COL_LAYOUT,
} from '../lib/ui';

export function CheckoutPage() {
  const { state } = useCart();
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
        <div className={CONTAINER}>
          <div className={CART_EMPTY}>
            <h1 className={EMPTY_HEADING}>Checkout</h1>
            <p className={EMPTY_TEXT}>Your cart is empty — add a pair before checking out.</p>
            <Link to="/products" className={BTN_PRIMARY}>
              Browse the collection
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

  return (
    <section className={PAGE}>
      <div className={`${CONTAINER} pt-8`}>
        <h1 className={SECTION_TITLE}>Checkout</h1>

        {products === null ? (
          <p className="my-4 text-muted" role="status">
            Preparing checkout…
          </p>
        ) : resolved.length === 0 ? (
          <div className={`${ALERT_ERROR} mb-[0.9rem]`}>
            The items in your cart are no longer available.{' '}
            <Link to="/products">Return to the shop</Link>.
          </div>
        ) : (
          <div className={TWO_COL_LAYOUT}>
            <div className={`${CARD} p-6`}>
              <h2 className="mb-[0.35rem] text-[1.25rem] font-bold">Delivery details</h2>
              <p className="mb-5 text-[0.9rem] text-muted">
                No online payment is taken here — we’ll contact you to confirm your order and
                delivery.
              </p>
              <CheckoutForm />
            </div>

            <aside className={ASIDE_STACK}>
              <OrderSummary
                subtotalMinor={totals.subtotalMinor}
                deliveryFeeMinor={totals.deliveryFeeMinor}
                totalMinor={totals.totalMinor}
                itemCount={totals.itemCount}
                lineCount={totals.lineCount}
              />
              <ul className="m-0 list-none px-1 text-[0.9rem] text-muted" aria-label="Items in this order">
                {resolved.map(({ line, product }) => (
                  <li key={`${line.product_id}-${line.size ?? 'one'}`} className="py-[0.12rem]">
                    {line.quantity} × {product.name}
                    {line.size !== null ? ` (EU ${line.size})` : ''}
                  </li>
                ))}
              </ul>
              <Link to="/cart" className={LINK_MUTED}>
                ← Back to cart
              </Link>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
