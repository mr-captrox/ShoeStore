import { readStorageJson, removeStorageItem, writeStorageJson } from './storage';

export const AUTH_TOKENS_KEY = 'shoestore.auth.tokens.v1';

export interface AuthTokens {
  access: string;
  refresh: string;
}

type Listener = () => void;
const subs = new Set<Listener>();

function emit(): void {
  for (const fn of subs) fn();
}

export function subscribeAuthTokens(fn: Listener): () => void {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function getAuthTokens(): AuthTokens | null {
  const raw = readStorageJson('local', AUTH_TOKENS_KEY);
  if (!isObj(raw)) return null;
  const { access, refresh } = raw;
  if (typeof access !== 'string' || typeof refresh !== 'string' || !access || !refresh) {
    return null;
  }
  return { access, refresh };
}

export function setAuthTokens(tokens: AuthTokens): void {
  writeStorageJson('local', AUTH_TOKENS_KEY, tokens);
  emit();
}

export function clearAuthTokens(): void {
  removeStorageItem('local', AUTH_TOKENS_KEY);
  emit();
}
