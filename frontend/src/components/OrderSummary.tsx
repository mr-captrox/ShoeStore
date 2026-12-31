import { Check, ReceiptText, Truck } from 'lucide-react';
import { formatBDT, formatMinorUnits } from '../lib/money';
import { DELIVERY_RULE } from '../lib/storeConfig';
import { CARD, SUMMARY_ROW, SUMMARY_TOTAL } from '../lib/ui';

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
  const progress = Math.min(
    100,
    Math.round((subtotalMinor / DELIVERY_RULE.freeThresholdMinor) * 100),
  );

  return (
    <div className={`${CARD} p-5`}>
      <h2 className="m-0 mb-4 flex items-center gap-2 text-[1.12rem] font-semibold text-ink">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <ReceiptText size={16} strokeWidth={2.1} aria-hidden="true" />
        </span>
        Order summary
      </h2>

      <div className={SUMMARY_ROW}>
        <span className="text-muted">
          Subtotal · {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
        <span className="font-semibold text-ink">{formatMinorUnits(subtotalMinor)}</span>
      </div>
      <div className={SUMMARY_ROW}>
        <span className="text-muted">Delivery</span>
        <span className={freeDelivery && subtotalMinor > 0 ? 'font-semibold text-success' : 'font-semibold text-ink'}>
          {freeDelivery && subtotalMinor > 0 ? 'Complimentary' : formatMinorUnits(deliveryFeeMinor)}
        </span>
      </div>
      <div className={SUMMARY_TOTAL}>
        <span>Total</span>
        <span>{formatMinorUnits(totalMinor)}</span>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-well/60 p-3">
        <div className="mb-2 flex items-center justify-between gap-2 text-[0.8rem] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-ink">
            {freeDelivery && subtotalMinor > 0 ? (
              <Check size={14} className="text-success" aria-hidden="true" />
            ) : (
              <Truck size={14} className="text-accent" aria-hidden="true" />
            )}
            {freeDelivery && subtotalMinor > 0 ? 'Free delivery unlocked' : 'Free delivery'}
          </span>
          {subtotalMinor > 0 && remainingMinor > 0 ? (
            <span className="text-muted">{formatBDT(remainingMinor / 100)} to go</span>
          ) : null}
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-label="Progress toward free delivery"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={subtotalMinor > 0 ? progress : 0}
        >
          <div
            className="h-full rounded-full bg-accent transition-all duration-500"
            style={{ width: `${subtotalMinor > 0 ? progress : 0}%` }}
          />
        </div>
        <p className="mt-2.5 mb-0 text-[0.81rem] leading-relaxed text-muted">
          {subtotalMinor <= 0
            ? `${lineCount} product lines in your cart.`
            : remainingMinor > 0
              ? `Add ${formatBDT(remainingMinor / 100)} more to unlock free delivery.`
              : 'Your order ships free anywhere in Bangladesh.'}
        </p>
      </div>
    </div>
  );
}
