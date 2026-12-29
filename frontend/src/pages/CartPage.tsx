import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/cart-context';
import type { Product } from '../types/api';
import { getAllActiveProducts } from '../api/client';
import { calculateTotals } from '../lib/money';
import { DELIVERY_RULE } from '../lib/storeConfig';
import { CartLineItem } from '../components/CartLineItem';
import { OrderSummary } from '../components/OrderSummary';
import {
  ALERT_ERROR,
  ASIDE_STACK,
  BTN_BLOCK,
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
        <div className={CONTAINER}>
          <div className={CART_EMPTY}>
            <h1 className={EMPTY_HEADING}>Your cart is empty</h1>
            <p className={EMPTY_TEXT}>Looks like you haven’t added any shoes yet.</p>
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
  const unavailable = products ? state.lines.length - resolved.length : 0;

  return (
    <section className={PAGE}>
      <div className={`${CONTAINER} pt-8`}>
        <h1 className={SECTION_TITLE}>Your cart</h1>

        {products === null ? (
          <p className="my-4 text-muted" role="status">
            Loading your cart…
          </p>
        ) : resolved.length === 0 ? (
          <div className={CART_EMPTY}>
            <p className={EMPTY_TEXT}>Some items in your cart are no longer available.</p>
            <Link to="/products" className={BTN_PRIMARY}>
              Browse the collection
            </Link>
          </div>
        ) : (
          <div className={TWO_COL_LAYOUT}>
            <div className={`${CARD} px-4`}>
              {unavailable > 0 ? (
                <p className={`${ALERT_ERROR} mt-4 mb-0`}>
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
              <Link to="/checkout" className={`${BTN_PRIMARY} ${BTN_BLOCK}`}>
                Proceed to checkout
              </Link>
              <Link to="/products" className={LINK_MUTED}>
                ← Continue shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
