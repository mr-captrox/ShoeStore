import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  Phone,
  ShoppingBag,
} from 'lucide-react';
import type { Order } from '../types/api';
import { formatBDT } from '../lib/money';
import { formatDate, firstName, titleCase } from '../lib/format';
import { isOrder, readOrderConfirmation } from '../lib/storage';
import {
  BADGE_ACCENT,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD,
  CONTAINER,
  EYEBROW,
  PAGE,
  SUMMARY_ROW,
  SUMMARY_TOTAL,
} from '../lib/ui';

export function ConfirmationPage() {
  const location = useLocation();
  const state = location.state as { order?: unknown } | null;
  const order: Order | null = isOrder(state?.order) ? state.order : readOrderConfirmation();
  const reduceMotion = useReducedMotion();

  if (!order) {
    return (
      <section className={PAGE}>
        <div className={`${CONTAINER} pt-12`}>
          <div className={`${CARD} mx-auto max-w-[560px] px-6 py-14 text-center`}>
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-well text-muted">
              <ShoppingBag size={28} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <h1 className="m-0 mb-2 font-display text-[2rem] font-semibold">No recent order</h1>
            <p className="mx-auto mb-7 max-w-[24rem] text-[0.95rem] text-muted">
              We couldn’t find an order confirmation to show.
            </p>
            <Link to="/products" className={BTN_PRIMARY}>
              Back to the shop
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const name = firstName(order.full_name);
  const placedOn = formatDate(order.created_at);

  return (
    <section className={PAGE}>
      <div className={`${CONTAINER} pt-10`}>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-[780px]"
        >
          <div className="mb-6 text-center">
            <motion.span
              initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.05 }}
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#eaf7ef] text-success"
            >
              <CheckCircle2 size={34} strokeWidth={2} aria-hidden="true" />
            </motion.span>
            <p className={`${EYEBROW} mb-2 justify-center`}>Order confirmed</p>
            <h1 className="m-0 font-display text-[clamp(2rem,4.5vw,2.8rem)] font-semibold tracking-[-0.03em]">
              Thank you{name ? `, ${name}` : ''}!
            </h1>
            <p className="mx-auto mt-3 mb-0 max-w-[34rem] text-[0.96rem] leading-relaxed text-muted">
              We’ve received your order and will call you on <strong>{order.phone}</strong> to
              confirm delivery to your address.
            </p>
          </div>

          <div className={`${CARD} overflow-hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-well/50 px-5 py-4 sm:px-7">
              <div>
                <div className="text-[0.7rem] font-bold tracking-[0.14em] text-muted uppercase">
                  Order number
                </div>
                <div className="font-display text-[1.35rem] font-bold text-ink">
                  {order.order_number}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={BADGE_ACCENT}>{titleCase(order.status)}</span>
                {placedOn ? (
                  <span className="text-[0.82rem] text-muted">Placed {placedOn}</span>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-0 md:grid-cols-[1.35fr_1fr]">
              <div className="border-b border-line p-5 sm:p-7 md:border-r md:border-b-0">
                <h2 className="m-0 mb-4 text-[1.05rem] font-semibold">Your pair{order.items.length === 1 ? '' : 's'}</h2>
                <ul className="m-0 list-none divide-y divide-line p-0">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div>
                        <div className="text-[0.92rem] font-bold text-ink">
                          {item.quantity} × {item.product_name}
                        </div>
                        <div className="text-[0.8rem] text-muted">
                          {item.size !== null ? `EU ${item.size}` : 'One size'} ·{' '}
                          {formatBDT(item.unit_price)} each
                        </div>
                      </div>
                      <div className="text-[0.9rem] font-bold whitespace-nowrap text-ink">
                        {formatBDT(item.line_total)}
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 border-t border-line pt-4">
                  <div className={SUMMARY_ROW}>
                    <span className="text-muted">Subtotal</span>
                    <span className="font-semibold">{formatBDT(order.subtotal)}</span>
                  </div>
                  <div className={SUMMARY_ROW}>
                    <span className="text-muted">Delivery</span>
                    <span className="font-semibold">
                      {Number(order.delivery_fee) === 0
                        ? 'Complimentary'
                        : formatBDT(order.delivery_fee)}
                    </span>
                  </div>
                  <div className={SUMMARY_TOTAL}>
                    <span>Total</span>
                    <span>{formatBDT(order.total)}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 p-5 sm:p-7">
                <div>
                  <h2 className="m-0 mb-3 text-[1.05rem] font-semibold">Delivery details</h2>
                  <ul className="m-0 list-none space-y-3 p-0 text-[0.86rem]">
                    <li className="flex gap-2.5">
                      <MapPin size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                      <span className="text-muted">
                        <strong className="block font-semibold text-ink">{order.full_name}</strong>
                        {order.address}
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <Phone size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                      <span className="text-muted">{order.phone}</span>
                    </li>
                    <li className="flex gap-2.5">
                      <CreditCard size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                      <span className="text-muted">
                        No online payment taken · pay on confirmation
                      </span>
                    </li>
                  </ul>
                </div>
                {order.note ? (
                  <div className="rounded-xl border border-line bg-well/60 p-3 text-[0.83rem] text-muted">
                    <span className="mb-1 block text-[0.7rem] font-bold tracking-[0.1em] uppercase">
                      Order note
                    </span>
                    {order.note}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/products" className={BTN_PRIMARY}>
              Continue shopping
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/" className={BTN_SECONDARY}>
              Back to home
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
