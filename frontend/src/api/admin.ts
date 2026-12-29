import type { AuthTokens } from '../lib/authSession';
import type {
  AuthUser,
  DailyDigest,
  LoginResponse,
  Order,
  OrderUpdatePayload,
  PaginatedResponse,
  Product,
  ProductWritePayload,
  TeamUser,
  TeamUserCreatePayload,
  TeamUserUpdatePayload,
  TokenPair,
} from '../types/api';
import { clearAuthTokens, getAuthTokens, setAuthTokens } from '../lib/authSession';
import { ApiError, apiFetch, isApiError, withQuery } from './client';
import type { ApiRequestOptions } from './client';

export const ADMIN_PAGE_SIZE = 12;

type ListQuery = {
  search?: string;
  page?: number;
};

async function rotateTokens(refresh: string): Promise<AuthTokens> {
  const data = await apiFetch<TokenPair>('/auth/refresh/', {
    method: 'POST',
    body: { refresh },
  });
  if (!data || typeof data.access !== 'string' || !data.access) {
    throw new ApiError('The store sent back an unexpected session response.', {
      kind: 'invalid-response',
    });
  }
  const nextRefresh = typeof data.refresh === 'string' && data.refresh ? data.refresh : refresh;
  return { access: data.access, refresh: nextRefresh };
}

let refreshJob: Promise<AuthTokens> | null = null;

async function authFetch<T>(path: string, opts: ApiRequestOptions = {}): Promise<T> {
  const tokens = getAuthTokens();
  if (!tokens) {
    throw new ApiError('Please sign in to continue.', { kind: 'http', status: 401 });
  }

  try {
    return await apiFetch<T>(path, { ...opts, accessToken: tokens.access });
  } catch (err) {
    if (!isApiError(err) || err.status !== 401) throw err;

    let next: AuthTokens;
    const cur = getAuthTokens();
    if (cur && cur.access !== tokens.access) {
      next = cur;
    } else {
      if (!refreshJob) {
        refreshJob = rotateTokens(tokens.refresh).finally(() => {
          refreshJob = null;
        });
      }
      try {
        next = await refreshJob;
      } catch (reErr) {
        if (isApiError(reErr) && (reErr.status === 401 || reErr.status === 400)) {
          clearAuthTokens();
        }
        throw err;
      }
      setAuthTokens(next);
    }

    return await apiFetch<T>(path, { ...opts, accessToken: next.access });
  }
}

export async function loginRequest(email: string, password: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/auth/login/', {
    method: 'POST',
    body: { email, password },
  });
}

export async function logoutRequest(refresh: string): Promise<void> {
  await apiFetch<void>('/auth/logout/', {
    method: 'POST',
    body: { refresh },
    allowEmpty: true,
  });
}

export async function getMe(signal?: AbortSignal): Promise<AuthUser> {
  return authFetch<AuthUser>('/auth/me/', { signal });
}

export async function getAdminOrders(
  q: { status?: string; search?: string; page?: number },
  signal?: AbortSignal,
): Promise<PaginatedResponse<Order>> {
  return authFetch<PaginatedResponse<Order>>(
    withQuery('/orders/', {
      status: q.status || undefined,
      search: q.search || undefined,
      ordering: '-created_at',
      page: q.page,
      page_size: ADMIN_PAGE_SIZE,
    }),
    { signal },
  );
}

export async function getAdminOrder(no: string, signal?: AbortSignal): Promise<Order> {
  return authFetch<Order>(`/orders/${encodeURIComponent(no)}/`, { signal });
}

export async function updateAdminOrder(no: string, body: OrderUpdatePayload): Promise<Order> {
  return authFetch<Order>(`/orders/${encodeURIComponent(no)}/`, {
    method: 'PATCH',
    body,
  });
}

export async function getLatestDigest(signal?: AbortSignal): Promise<DailyDigest> {
  return authFetch<DailyDigest>('/insights/digests/latest/', { signal });
}

export async function getDigests(
  q: { page?: number } = {},
  signal?: AbortSignal,
): Promise<PaginatedResponse<DailyDigest>> {
  return authFetch<PaginatedResponse<DailyDigest>>(
    withQuery('/insights/digests/', {
      ordering: '-day',
      page: q.page,
      page_size: ADMIN_PAGE_SIZE,
    }),
    { signal },
  );
}

export async function getDigest(day: string, signal?: AbortSignal): Promise<DailyDigest> {
  return authFetch<DailyDigest>(`/insights/digests/${encodeURIComponent(day)}/`, { signal });
}

function productJson(p: Omit<ProductWritePayload, 'image'>): Record<string, unknown> {
  return {
    name: p.name,
    category: p.category,
    description: p.description,
    price: p.price,
    sizes: p.sizes,
    features: p.features,
    stock: p.stock,
    is_active: p.is_active,
  };
}

function productFormData(p: ProductWritePayload): FormData {
  const fd = new FormData();
  fd.append('name', p.name);
  fd.append('category', p.category);
  fd.append('description', p.description);
  fd.append('price', p.price);
  fd.append('stock', String(p.stock));
  fd.append('is_active', p.is_active ? 'true' : 'false');
  for (const s of p.sizes) fd.append('sizes', String(s));
  for (const f of p.features) fd.append('features', f);
  if (p.image) fd.append('image', p.image);
  return fd;
}

export async function getAdminProducts(
  q: ListQuery,
  signal?: AbortSignal,
): Promise<PaginatedResponse<Product>> {
  return authFetch<PaginatedResponse<Product>>(
    withQuery('/products/', {
      search: q.search || undefined,
      ordering: 'id',
      page: q.page,
      page_size: ADMIN_PAGE_SIZE,
    }),
    { signal },
  );
}

export async function getAdminProduct(slug: string, signal?: AbortSignal): Promise<Product> {
  return authFetch<Product>(`/products/${encodeURIComponent(slug)}/`, { signal });
}

export async function createAdminProduct(p: ProductWritePayload): Promise<Product> {
  const body = p.image ? productFormData(p) : productJson(p);
  return authFetch<Product>('/products/', { method: 'POST', body });
}

export async function updateAdminProduct(slug: string, p: ProductWritePayload): Promise<Product> {
  const path = `/products/${encodeURIComponent(slug)}/`;
  const { image, ...rest } = p;
  let prod = await authFetch<Product>(path, { method: 'PATCH', body: productJson(rest) });
  if (image) {
    const fd = new FormData();
    fd.append('image', image);
    prod = await authFetch<Product>(path, { method: 'PATCH', body: fd });
  }
  return prod;
}

export async function deleteAdminProduct(slug: string): Promise<void> {
  await authFetch<void>(`/products/${encodeURIComponent(slug)}/`, {
    method: 'DELETE',
    allowEmpty: true,
  });
}

export async function getAdminUsers(
  q: ListQuery,
  signal?: AbortSignal,
): Promise<PaginatedResponse<TeamUser>> {
  return authFetch<PaginatedResponse<TeamUser>>(
    withQuery('/users/', {
      search: q.search || undefined,
      ordering: 'email',
      page: q.page,
      page_size: ADMIN_PAGE_SIZE,
    }),
    { signal },
  );
}

export async function createAdminUser(body: TeamUserCreatePayload): Promise<TeamUser> {
  return authFetch<TeamUser>('/users/', { method: 'POST', body });
}

export async function updateAdminUser(id: number, body: TeamUserUpdatePayload): Promise<TeamUser> {
  return authFetch<TeamUser>(`/users/${id}/`, { method: 'PATCH', body });
}

export async function deactivateAdminUser(id: number): Promise<void> {
  await authFetch<void>(`/users/${id}/`, { method: 'DELETE', allowEmpty: true });
}
