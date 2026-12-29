import { formatBDT, formatMinorUnits } from '../lib/money';
import { DELIVERY_RULE } from '../lib/storeConfig';
import { SUMMARY_ROW, SUMMARY_TOTAL } from '../lib/ui';

interface OrderSummaryProps {
  subtotalMinor: number;
  deliveryFeeMinor: number;
  totalMinor: number;
  itemCount: number;
  lineCount: number;
}

export function OrderSummary({
  subtotalMinor,
  deliveryFeeMinor,
  totalMinor,
  itemCount,
  lineCount,
}: OrderSummaryProps) {
  const freeDelivery = deliveryFeeMinor === 0;
  const remainingMinor = Math.max(0, DELIVERY_RULE.freeThresholdMinor - subtotalMinor);

  return (
    <div className="rounded-[0.75rem] border border-line bg-card p-5">
      <h2 className="mb-3 text-[1.15rem] font-bold">Order summary</h2>
      <div className={SUMMARY_ROW}>
        <span>
          Subtotal · {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
        <span>{formatMinorUnits(subtotalMinor)}</span>
      </div>
      <div className={SUMMARY_ROW}>
        <span>Delivery</span>
        <span>
          {freeDelivery && subtotalMinor > 0 ? 'Complimentary' : formatMinorUnits(deliveryFeeMinor)}
        </span>
      </div>
      <div className={SUMMARY_TOTAL}>
        <span>Total</span>
        <span>{formatMinorUnits(totalMinor)}</span>
      </div>
      <p className="mt-3 text-[0.83rem] text-muted">
        {subtotalMinor <= 0
          ? `${lineCount} product lines in your cart.`
          : remainingMinor > 0
            ? `Add ${formatBDT(remainingMinor / 100)} more to unlock free delivery.`
            : 'Free delivery unlocked.'}
      </p>
    </div>
  );
}
