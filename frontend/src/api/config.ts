export const DEFAULT_API_BASE_URL = 'http://127.0.0.1:8001/api/v1';

export function normaliseApiBaseUrl(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) return DEFAULT_API_BASE_URL;
  return trimmed.replace(/\/+$/, '');
}

export const API_BASE_URL = normaliseApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

