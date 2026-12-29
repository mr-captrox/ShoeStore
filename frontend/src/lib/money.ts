export const MINOR_UNITS_PER_TAKA = 100;

export interface DeliveryRule {
  feeMinor: number;
  freeThresholdMinor: number;
}

export interface CartTotals {
  subtotalMinor: number;
  deliveryFeeMinor: number;
  totalMinor: number;
  itemCount: number;
  lineCount: number;
}

export function toMinorUnits(val: string | number): number {
  const n = typeof val === 'number' ? val : Number(val.replace(/,/g, '').trim());
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * MINOR_UNITS_PER_TAKA);
}

export function fromMinorUnits(minor: number): number {
  return minor / MINOR_UNITS_PER_TAKA;
}

export function formatBDT(val: string | number): string {
  const n = typeof val === 'number' ? val : Number(String(val).replace(/,/g, '').trim());
  if (!Number.isFinite(n)) return '৳—';
  const abs = Math.abs(n);
  const frac = Math.round(abs * 100) % 100 !== 0;
  const out = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: frac ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(abs);
  return `${n < 0 ? '−' : ''}৳${out}`;
}

export function formatMinorUnits(minor: number): string {
  return formatBDT(fromMinorUnits(minor));
}

export function calculateDeliveryFee(sub: number, rule: DeliveryRule): number {
  if (sub <= 0 || sub >= rule.freeThresholdMinor) return 0;
  return rule.feeMinor;
}

export function calculateTotals(
  lines: ReadonlyArray<{ price: string; quantity: number }>,
  rule: DeliveryRule,
): CartTotals {
  const sub = lines.reduce((sum, ln) => sum + toMinorUnits(ln.price) * ln.quantity, 0);
  const fee = calculateDeliveryFee(sub, rule);
  return {
    subtotalMinor: sub,
    deliveryFeeMinor: fee,
    totalMinor: sub + fee,
    itemCount: lines.reduce((sum, ln) => sum + ln.quantity, 0),
    lineCount: lines.length,
  };
}

export function amountUntilFreeDelivery(sub: number, rule: DeliveryRule): number {
  if (sub <= 0) return rule.freeThresholdMinor;
  if (rule.feeMinor === 0) return 0;
  return Math.max(0, rule.freeThresholdMinor - sub);
}

export function formatDeliveryFeeLabel(fee: number): string {
  return fee === 0 ? 'Complimentary' : formatMinorUnits(fee);
}
