import { useCallback, useEffect, useMemo, useReducer } from 'react';
import type { ReactNode } from 'react';
import type { Product } from '../types/api';
import { CART_STORAGE_KEY, readStorageJson, writeStorageJson } from '../lib/storage';
import { cartReducer } from './cartReducer';
import type { CartState } from './cartReducer';
import { CartContext } from './cart-context';
import type { CartContextValue } from './cart-context';

function isCart(v: unknown): v is CartState {
  return typeof v === 'object' && v !== null && Array.isArray((v as { lines?: unknown }).lines);
}

function loadCart(): CartState | null {
  const raw = readStorageJson('local', CART_STORAGE_KEY);
  return isCart(raw) ? raw : null;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { lines: [] }, (init) => loadCart() ?? init);

  useEffect(() => {
    writeStorageJson('local', CART_STORAGE_KEY, state);
  }, [state]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== CART_STORAGE_KEY) return;
      dispatch({ type: 'REPLACE_CART', payload: (e.newValue ? loadCart() : null) ?? { lines: [] } });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addToCart = useCallback((p: Product, size: number | null, qty: number) => {
    if (p.sizes.length > 0 && size === null) return;
    if (qty <= 0 || p.stock <= 0) return;
    dispatch({
      type: 'ADD_ITEM',
      payload: {
        product_id: p.id,
        product_name: p.name,
        slug: p.slug,
        size: p.sizes.length > 0 ? size : null,
        quantity: Math.min(qty, p.stock),
        price: p.price,
        images: p.images,
      },
    });
  }, []);

  const setQuantity = useCallback((product_id: number, size: number | null, quantity: number) => {
    dispatch({ type: 'SET_QUANTITY', payload: { product_id, size, quantity } });
  }, []);

  const removeFromCart = useCallback((product_id: number, size: number | null) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { product_id, size } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({ state, dispatch, addToCart, setQuantity, removeFromCart, clearCart }),
    [state, addToCart, setQuantity, removeFromCart, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
