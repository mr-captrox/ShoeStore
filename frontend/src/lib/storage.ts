import type { Order } from '../types/api';

export const CART_STORAGE_KEY = 'shoestore.cart.v1';
export const ORDER_CONFIRMATION_KEY = 'shoestore.lastOrder.v1';

type Kind = 'local' | 'session';

function store(kind: Kind): Storage | null {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function readStorageJson(kind: Kind, key: string): unknown | null {
  const s = store(kind);
  if (!s) return null;
  try {
    const raw = s.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function writeStorageJson(kind: Kind, key: string, val: unknown): boolean {
  const s = store(kind);
  if (!s) return false;
  try {
    s.setItem(key, JSON.stringify(val));
    return true;
  } catch {
    return false;
  }
}

export function removeStorageItem(kind: Kind, key: string): void {
  try {
    store(kind)?.removeItem(key);
  } catch {
    return;
  }
}

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function isOrder(v: unknown): v is Order {
  if (!isObj(v)) return false;
  return (
    typeof v.order_number === 'string' &&
    typeof v.status === 'string' &&
    typeof v.full_name === 'string' &&
    typeof v.total === 'string' &&
    typeof v.subtotal === 'string' &&
    typeof v.delivery_fee === 'string' &&
    Array.isArray(v.items)
  );
}

export function saveOrderConfirmation(order: Order): void {
  writeStorageJson('session', ORDER_CONFIRMATION_KEY, order);
}

export function readOrderConfirmation(): Order | null {
  const v = readStorageJson('session', ORDER_CONFIRMATION_KEY);
  return isOrder(v) ? v : null;
}
