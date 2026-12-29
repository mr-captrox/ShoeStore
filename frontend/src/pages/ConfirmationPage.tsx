import { Link, useLocation } from 'react-router-dom';
import type { Order } from '../types/api';
import { formatBDT } from '../lib/money';
import { formatDate, firstName } from '../lib/format';
import { isOrder, readOrderConfirmation } from '../lib/storage';
import {
  BTN_PRIMARY,
  CARD,
  CART_EMPTY,
  CONTAINER,
  EMPTY_HEADING,
  EMPTY_TEXT,
  PAGE,
  SUMMARY_ROW,
  SUMMARY_TOTAL,
} from '../lib/ui';

export function ConfirmationPage() {
  const location = useLocation();
  const state = location.state as { order?: unknown } | null;
  const order: Order | null = isOrder(state?.order) ? state.order : readOrderConfirmation();

  if (!order) {
    return (
      <section className={PAGE}>
        <div className={CONTAINER}>
          <div className={CART_EMPTY}>
            <h1 className={EMPTY_HEADING}>No recent order</h1>
            <p className={EMPTY_TEXT}>We couldn’t find an order confirmation to show.</p>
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
    <div className={CONTAINER}>
      <section className={`${CARD} mx-auto my-10 max-w-[720px] p-8`}>
        <h1 className="mb-2 text-[2rem] font-bold">Thank you{name ? `, ${name}` : ''}!</h1>
        <p className="mb-5 text-muted">
          Order <strong>{order.order_number}</strong> · Status: {order.status}
          {placedOn ? ` · Placed ${placedOn}` : ''}
        </p>

        <p className="my-4">
          We’ve received your order and will contact you on <strong>{order.phone}</strong> to
          confirm delivery to your address.
        </p>

        <ul className="my-4 list-disc pl-[1.2rem]">
          {order.items.map((item) => (
            <li key={item.id} className="mb-[0.4rem] text-[0.93rem]">
              {item.quantity} × {item.product_name}
              {item.size !== null ? ` (EU ${item.size})` : ''} — {formatBDT(item.line_total)}
            </li>
          ))}
        </ul>

        <div className={SUMMARY_ROW}>
          <span>Subtotal</span>
          <span>{formatBDT(order.subtotal)}</span>
        </div>
        <div className={SUMMARY_ROW}>
          <span>Delivery</span>
          <span>
            {Number(order.delivery_fee) === 0 ? 'Complimentary' : formatBDT(order.delivery_fee)}
          </span>
        </div>
        <div className={SUMMARY_TOTAL}>
          <span>Total</span>
          <span>{formatBDT(order.total)}</span>
        </div>

        <p className="mt-4 mb-6 text-[0.9rem] text-muted">
          Delivering to: {order.full_name}, {order.address}
        </p>

        <Link to="/products" className={BTN_PRIMARY}>
          Continue shopping
        </Link>
      </section>
    </div>
  );
}
