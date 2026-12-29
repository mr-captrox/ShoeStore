import { toMinorUnits } from './money';

export const STORE_NAME = 'ShoeStore';
export const MAX_ORDER_QUANTITY = 10;
export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 48;

function parseNum(raw: string | undefined, fallback: number): number {
  if (raw === undefined || raw.trim() === '') return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export const DELIVERY_FEE_TAKA = parseNum(import.meta.env.VITE_DELIVERY_FEE, 60);
export const FREE_DELIVERY_THRESHOLD_TAKA = parseNum(
  import.meta.env.VITE_FREE_DELIVERY_THRESHOLD,
  5000,
);

export const DELIVERY_RULE = Object.freeze({
  feeMinor: toMinorUnits(DELIVERY_FEE_TAKA),
  freeThresholdMinor: toMinorUnits(FREE_DELIVERY_THRESHOLD_TAKA),
});
