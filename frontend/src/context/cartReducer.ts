import { MAX_ORDER_QUANTITY } from '../lib/storeConfig';

export interface CartLine {
  product_id: number;
  product_name: string;
  slug: string;
  size: number | null;
  quantity: number;
  price: string;
  images: string[];
}

export interface CartState {
  lines: CartLine[];
}

export type CartAction =
  | { type: 'ADD_ITEM'; payload: CartLine }
  | { type: 'SET_QUANTITY'; payload: { product_id: number; size: number | null; quantity: number } }
  | { type: 'REMOVE_ITEM'; payload: { product_id: number; size: number | null } }
  | { type: 'CLEAR_CART' }
  | { type: 'REPLACE_CART'; payload: CartState };

function sameLine(ln: CartLine, pid: number, size: number | null): boolean {
  return ln.product_id === pid && ln.size === size;
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const it = action.payload;
      const qty = Math.min(Math.max(it.quantity, 1), MAX_ORDER_QUANTITY);
      const found = state.lines.some((ln) => sameLine(ln, it.product_id, it.size));
      if (!found) return { lines: [...state.lines, { ...it, quantity: qty }] };
      return {
        lines: state.lines.map((ln) =>
          sameLine(ln, it.product_id, it.size)
            ? { ...ln, quantity: Math.min(ln.quantity + qty, MAX_ORDER_QUANTITY) }
            : ln,
        ),
      };
    }
    case 'SET_QUANTITY': {
      const { product_id, size, quantity } = action.payload;
      if (quantity <= 0) {
        return { lines: state.lines.filter((ln) => !sameLine(ln, product_id, size)) };
      }
      return {
        lines: state.lines.map((ln) =>
          sameLine(ln, product_id, size)
            ? { ...ln, quantity: Math.min(quantity, MAX_ORDER_QUANTITY) }
            : ln,
        ),
      };
    }
    case 'REMOVE_ITEM':
      return {
        lines: state.lines.filter(
          (ln) => !sameLine(ln, action.payload.product_id, action.payload.size),
        ),
      };
    case 'CLEAR_CART':
      return { lines: [] };
    case 'REPLACE_CART':
      return action.payload;
    default:
      return state;
  }
}
