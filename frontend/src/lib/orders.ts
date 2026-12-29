import type { OrderStatus } from '../types/api';

export const ORDER_STATUSES: ReadonlyArray<OrderStatus> = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];
