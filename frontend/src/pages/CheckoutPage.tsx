import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, CreditCard, MapPin, PackageCheck, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/cart-context';
import type { Product } from '../types/api';
import { getAllActiveProducts } from '../api/client';
import { calculateTotals, formatMinorUnits, toMinorUnits } from '../lib/money';
import { DELIVERY_RULE } from '../lib/storeConfig';
import { CheckoutForm } from '../components/CheckoutForm';
import { OrderSummary } from '../components/OrderSummary';
import { Reveal } from '../components/Reveal';
import {
  ALERT_ERROR,
  ASIDE_STACK,
  BTN_PRIMARY,
  CARD,
  CONTAINER,
  EYEBROW,
  LINK_MUTED,
  PAGE,
  SECTION_TITLE,
  TWO_COL_LAYOUT,
} from '../lib/ui';

const STEPS = [
  { label: 'Cart', icon: ShoppingBag },
  { label: 'Delivery details', icon: MapPin },
  { label: 'Confirmation', icon: PackageCheck },
];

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
        <div className={`${CONTAINER} pt-12`}>
          <div className={`${CARD} mx-auto max-w-[560px] px-6 py-14 text-center`}>
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <ShoppingBag size={28} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <h1 className="m-0 mb-2 font-display text-[2rem] font-semibold text-ink">Checkout</h1>
            <p className="mx-auto mb-7 max-w-[24rem] text-[0.95rem] text-muted">
              Your cart is empty — add a pair before checking out.
            </p>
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
      <div className={`${CONTAINER} pt-10`}>
        <div className="mb-7">
          <p className={EYEBROW}>Almost there</p>
          <h1 className={`${SECTION_TITLE} m-0`}>Checkout</h1>
        </div>

        <ol className="mb-8 flex list-none flex-wrap items-center gap-2 p-0 text-[0.82rem] font-semibold sm:gap-3">
          {STEPS.map(({ label, icon: Icon }, index) => {
            const done = index === 0;
            const active = index === 1;
            return (
              <li key={label} className="flex items-center gap-2 sm:gap-3">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 ${
                    active
                      ? 'border-accent bg-accent text-white shadow-[0_12px_22px_-14px_rgba(211,84,0,0.95)]'
                      : done
                        ? 'border-[#b9e4ca] bg-[#eefaf2] text-success'
                        : 'border-line bg-card text-muted'
                  }`}
                >
                  {done ? (
                    <Check size={15} strokeWidth={2.6} aria-hidden="true" />
                  ) : (
                    <Icon size={15} strokeWidth={2.2} aria-hidden="true" />
                  )}
                  {label}
                </span>
                {index < STEPS.length - 1 ? (
                  <span className="h-px w-5 bg-line-strong sm:w-9" aria-hidden="true" />
                ) : null}
              </li>
            );
          })}
        </ol>

        {products === null ? (
          <div className={`${CARD} space-y-4 p-6`} aria-label="Preparing checkout">
            <div className="h-6 w-48 animate-pulse rounded-full bg-well" />
            <div className="h-12 animate-pulse rounded-xl bg-well" />
            <div className="h-12 animate-pulse rounded-xl bg-well" />
          </div>
        ) : resolved.length === 0 ? (
          <div className={`${ALERT_ERROR} mb-[0.9rem]`}>
            The items in your cart are no longer available.{' '}
            <Link to="/products">Return to the shop</Link>.
          </div>
        ) : (
          <Reveal>
            <div className={TWO_COL_LAYOUT}>
              <div className={`${CARD} p-5 sm:p-7`}>
                <div className="mb-5 flex items-start gap-3 border-b border-line pb-5">
                  <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-accent-soft text-accent">
                    <MapPin size={20} strokeWidth={2.1} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="m-0 text-[1.3rem] font-semibold text-ink">Delivery details</h2>
                    <p className="mt-1 mb-0 text-[0.9rem] leading-relaxed text-muted">
                      No online payment is taken here — we’ll contact you to confirm your order
                      and delivery.
                    </p>
                  </div>
                </div>
                <CheckoutForm />
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-[0.8rem] text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck size={15} className="text-accent" aria-hidden="true" />
                    Your details are only used to fulfil this order.
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CreditCard size={15} className="text-accent" aria-hidden="true" />
                    Pay on confirmation.
                  </span>
                </div>
              </div>

              <aside className={ASIDE_STACK}>
                <OrderSummary
                  subtotalMinor={totals.subtotalMinor}
                  deliveryFeeMinor={totals.deliveryFeeMinor}
                  totalMinor={totals.totalMinor}
                  itemCount={totals.itemCount}
                  lineCount={totals.lineCount}
                />

                <div className={`${CARD} p-5`}>
                  <h2 className="m-0 mb-3 text-[0.95rem] font-bold text-ink">Items in this order</h2>
                  <ul className="m-0 list-none space-y-3 p-0" aria-label="Items in this order">
                    {resolved.map(({ line, product }) => {
                      const image = product.images[0] ?? product.image;
                      return (
                        <li
                          key={`${line.product_id}-${line.size ?? 'one'}`}
                          className="flex items-center gap-3"
                        >
                          <span className="h-11 w-11 flex-none overflow-hidden rounded-xl border border-line bg-well">
                            {image ? (
                              <img
                                src={image}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </span>
                          <span className="min-w-0 flex-1 text-[0.86rem]">
                            <span className="block truncate font-semibold text-ink">
                              {product.name}
                            </span>
                            <span className="text-[0.78rem] text-muted">
                              {line.size !== null ? `EU ${line.size} · ` : ''}
                              Qty {line.quantity}
                            </span>
                          </span>
                          <span className="text-[0.84rem] font-bold whitespace-nowrap text-ink">
                            {formatMinorUnits(toMinorUnits(product.price) * line.quantity)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <Link to="/cart" className={LINK_MUTED}>
                  <ArrowLeft size={15} aria-hidden="true" />
                  Back to cart
                </Link>
              </aside>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
