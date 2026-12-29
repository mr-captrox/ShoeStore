import type {
  Category,
  HealthResponse,
  Order,
  OrderCreatePayload,
  PaginatedResponse,
  Product,
  ProductQuery,
} from '../types/api';
import { API_BASE_URL } from './config';
import { MAX_PAGE_SIZE } from '../lib/storeConfig';

export type ApiErrorKind = 'aborted' | 'timeout' | 'network' | 'http' | 'invalid-response';

interface ApiErrorOptions {
  kind: ApiErrorKind;
  status?: number | null;
  fieldErrors?: Record<string, string[]>;
  payload?: unknown;
  cause?: unknown;
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly fieldErrors: Record<string, string[]>;
  readonly payload: unknown;

  constructor(msg: string, opts: ApiErrorOptions) {
    super(msg, { cause: opts.cause });
    this.name = 'ApiError';
    this.kind = opts.kind;
    this.status = opts.status ?? null;
    this.fieldErrors = opts.fieldErrors ?? {};
    this.payload = opts.payload;
  }
}

export function isApiError(err: unknown): err is ApiError {
  return err instanceof ApiError;
}

export function toApiError(err: unknown): ApiError {
  if (isApiError(err)) return err;
  if (err instanceof DOMException && err.name === 'AbortError') {
    return new ApiError('The request was cancelled.', { kind: 'aborted', cause: err });
  }
  return new ApiError('Something unexpected went wrong while talking to the store.', {
    kind: 'network',
    cause: err,
  });
}

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function collectMsgs(v: unknown, out: string[]): void {
  if (typeof v === 'string') {
    const s = v.trim();
    if (s) out.push(s);
    return;
  }
  if (Array.isArray(v)) {
    for (const item of v) collectMsgs(item, out);
    return;
  }
  if (isObj(v)) {
    for (const nested of Object.values(v)) collectMsgs(nested, out);
  }
}

export function extractFieldErrors(payload: unknown): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!isObj(payload)) return out;
  for (const [field, val] of Object.entries(payload)) {
    const msgs: string[] = [];
    collectMsgs(val, msgs);
    if (msgs.length > 0) out[field] = msgs;
  }
  return out;
}

function pickErrorMsg(
  fieldErrors: Record<string, string[]>,
  payload: unknown,
  status: number,
): string {
  if (isObj(payload) && typeof payload.detail === 'string') return payload.detail;
  if (typeof payload === 'string' && payload.trim()) return payload.trim();
  if (Array.isArray(payload)) {
    const msgs: string[] = [];
    collectMsgs(payload, msgs);
    if (msgs.length > 0) return msgs[0] as string;
  }
  const order = ['items', 'non_field_errors', 'detail', 'full_name', 'phone', 'email', 'address'];
  for (const field of order) {
    const msg = fieldErrors[field]?.[0];
    if (msg) return msg;
  }
  const first = Object.values(fieldErrors).flat()[0];
  if (first) return first;
  if (status === 404) return 'We couldn’t find what you were looking for.';
  if (status === 429) return 'Too many attempts. Please wait a moment and try again.';
  if (status >= 500) return 'The store is having a moment. Please try again shortly.';
  return 'The store couldn’t complete that request. Please try again.';
}

async function readErrBody(res: Response): Promise<unknown> {
  try {
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  } catch {
    return null;
  }
}

type QueryVal = string | number | boolean | null | undefined;

export function withQuery(path: string, q?: Record<string, QueryVal>): string {
  const sp = new URLSearchParams();
  if (q) {
    for (const [k, v] of Object.entries(q)) {
      if (v === undefined || v === null || v === '') continue;
      sp.set(k, String(v));
    }
  }
  const s = sp.toString();
  return s ? `${path}?${s}` : path;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
  accessToken?: string | null;
  allowEmpty?: boolean;
}

export type ApiRequestOptions = RequestOptions;

const DEFAULT_TIMEOUT = 12_000;

export async function apiFetch<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    body,
    signal,
    timeoutMs = DEFAULT_TIMEOUT,
    accessToken = null,
    allowEmpty = false,
  } = opts;

  if (signal?.aborted) {
    throw new ApiError('The request was cancelled.', { kind: 'aborted', cause: signal.reason });
  }

  const ctrl = new AbortController();
  let timedOut = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const onAbort = () => ctrl.abort(signal?.reason);
  signal?.addEventListener('abort', onAbort, { once: true });

  if (timeoutMs > 0 && Number.isFinite(timeoutMs)) {
    timer = setTimeout(() => {
      timedOut = true;
      ctrl.abort();
    }, timeoutMs);
  }

  const isFd = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined && !isFd) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  try {
    let res: Response;
    try {
      res = await fetch(url, {
        method,
        headers,
        signal: ctrl.signal,
        ...(body !== undefined ? { body: isFd ? (body as FormData) : JSON.stringify(body) } : {}),
      });
    } catch (err) {
      if (timedOut) {
        throw new ApiError('The store took too long to respond. Check your connection and try again.', {
          kind: 'timeout',
          cause: err,
        });
      }
      if (signal?.aborted) {
        throw new ApiError('The request was cancelled.', { kind: 'aborted', cause: err });
      }
      throw new ApiError(
        'We couldn’t reach the store. Check your connection and make sure the shop is online.',
        { kind: 'network', cause: err },
      );
    }

    if (!res.ok) {
      const payload = await readErrBody(res);
      const fieldErrors = extractFieldErrors(payload);
      throw new ApiError(pickErrorMsg(fieldErrors, payload, res.status), {
        kind: 'http',
        status: res.status,
        fieldErrors,
        payload,
      });
    }

    if (res.status === 204) return undefined as T;

    let text: string;
    try {
      text = await res.text();
    } catch (err) {
      throw new ApiError('The store sent back something we couldn’t read. Please try again.', {
        kind: 'invalid-response',
        status: res.status,
        cause: err,
      });
    }

    if (!text) {
      if (allowEmpty) return undefined as T;
      throw new ApiError('The store sent back something we couldn’t read. Please try again.', {
        kind: 'invalid-response',
        status: res.status,
      });
    }

    try {
      return JSON.parse(text) as T;
    } catch (err) {
      throw new ApiError('The store sent back something we couldn’t read. Please try again.', {
        kind: 'invalid-response',
        status: res.status,
        cause: err,
      });
    }
  } finally {
    if (timer !== undefined) clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

function productParams(q: ProductQuery): Record<string, QueryVal> {
  return {
    search: q.search?.trim() || undefined,
    category: q.category || undefined,
    min_price: q.min_price || undefined,
    max_price: q.max_price || undefined,
    ordering: q.ordering || undefined,
    page: q.page,
    page_size: q.page_size,
    in_stock: q.in_stock,
  };
}

export async function getProducts(
  q: ProductQuery = {},
  signal?: AbortSignal,
): Promise<PaginatedResponse<Product>> {
  return apiFetch<PaginatedResponse<Product>>(withQuery('/products/', productParams(q)), {
    signal,
  });
}

export async function getProduct(slug: string, signal?: AbortSignal): Promise<Product> {
  return apiFetch<Product>(`/products/${encodeURIComponent(slug)}/`, { signal });
}

export async function getCategories(signal?: AbortSignal): Promise<Category[]> {
  const payload = await apiFetch<Category[] | PaginatedResponse<Category>>('/categories/', {
    signal,
  });
  if (Array.isArray(payload)) return payload;
  if (isObj(payload) && Array.isArray(payload.results)) return payload.results as Category[];
  throw new ApiError('The store sent back an unexpected category list.', {
    kind: 'invalid-response',
    payload,
  });
}

export async function createOrder(
  payload: OrderCreatePayload,
  signal?: AbortSignal,
): Promise<Order> {
  return apiFetch<Order>('/orders/', {
    method: 'POST',
    body: payload,
    signal,
    timeoutMs: 20_000,
  });
}

export async function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return apiFetch<HealthResponse>('/health/', { signal, timeoutMs: 5_000 });
}

export async function getAllActiveProducts(signal?: AbortSignal): Promise<Product[]> {
  const list: Product[] = [];
  const seen = new Set<number>();
  const maxPages = 100;

  for (let page = 1; page <= maxPages; page += 1) {
    const res = await getProducts({ page, page_size: MAX_PAGE_SIZE, ordering: 'id' }, signal);
    for (const p of res.results) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        list.push(p);
      }
    }
    if (!res.next || res.results.length === 0) break;
  }

  return list;
}

export const api = {
  getProducts,
  getProduct,
  getCategories,
  createOrder,
  getHealth,
  getAllActiveProducts,
};
