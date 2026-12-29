import { createContext, useContext } from 'react';
import type { Dispatch } from 'react';
import type { Product } from '../types/api';
import type { CartAction, CartState } from './cartReducer';

export interface CartContextValue {
  state: CartState;
  dispatch: Dispatch<CartAction>;
  addToCart: (product: Product, size: number | null, quantity: number) => void;
  setQuantity: (product_id: number, size: number | null, quantity: number) => void;
  removeFromCart: (product_id: number, size: number | null) => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
