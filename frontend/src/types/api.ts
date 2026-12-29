export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
  product_count?: number;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: string;
  sizes: number[];
  features: string[];
  stock: number;
  in_stock: boolean;
  is_active: boolean;
  image: string;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  product_count: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ProductQuery {
  search?: string;
  category?: string;
  min_price?: string;
  max_price?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
  in_stock?: boolean;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | (string & {});

export interface OrderItem {
  id: number;
  product: number | null;
  product_name: string;
  size: number | null;
  unit_price: string;
  quantity: number;
  line_total: string;
}

export interface Order {
  order_number: string;
  status: OrderStatus;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  note: string;
  subtotal: string;
  delivery_fee: string;
  total: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
  updated_by?: string | null;
}

export interface OrderItemInput {
  product_id: number;
  size?: number | null;
  quantity: number;
}

export interface OrderCreatePayload {
  full_name: string;
  email: string;
  phone: string;
  address: string;
  note?: string;
  items: OrderItemInput[];
}

export interface HealthResponse {
  status: string;
  database: string;
}

export type Role = 'owner' | 'admin' | 'staff' | 'customer';

export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  role: Role;
  date_joined: string;
}

export interface TokenPair {
  access: string;
  refresh: string;
}

export interface LoginResponse extends TokenPair {
  user: AuthUser;
}

export interface TeamUser extends AuthUser {
  is_active: boolean;
  last_login: string | null;
}

export interface TeamUserCreatePayload {
  email: string;
  full_name: string;
  role: Exclude<Role, 'customer'>;
  password: string;
  is_active: boolean;
}

export interface TeamUserUpdatePayload {
  full_name?: string;
  role?: Role;
  is_active?: boolean;
  password?: string;
}

export interface OrderUpdatePayload {
  status?: OrderStatus;
  full_name?: string;
  email?: string;
  phone?: string;
  address?: string;
  note?: string;
}

export interface ProductWritePayload {
  name: string;
  category: string;
  description: string;
  price: string;
  sizes: number[];
  features: string[];
  stock: number;
  is_active: boolean;
  image?: File | null;
}

export interface DigestTopProduct {
  product_id: number | null;
  name: string;
  quantity: number;
  revenue: string;
}

export interface DigestLowStockItem {
  product_id: number;
  name: string;
  slug: string;
  stock: number;
}

export interface DailyDigest {
  day: string;
  orders_count: number;
  cancelled_count: number;
  units_sold: number;
  revenue: string;
  average_order_value: string;
  top_products: DigestTopProduct[];
  low_stock: DigestLowStockItem[];
  status_breakdown: Record<string, number>;
  summary: string;
  generated_at: string;
}
