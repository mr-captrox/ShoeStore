import { useEffect, useRef, useState } from 'react';
import { isApiError } from '../api/client';

interface Result<T> {
  key: string | null;
  nonce: number;
  data: T | null;
  error: string | null;
  status: number | null;
}

export interface ApiResource<T> {
  data: T | null;
  error: string | null;
  status: number | null;
  loading: boolean;
  reload: () => void;
}

export function useApiResource<T>(
  key: string | null,
  loader: (signal: AbortSignal) => Promise<T>,
  fallback = 'Something went wrong. Please try again.',
): ApiResource<T> {
  const [nonce, setNonce] = useState(0);
  const [res, setRes] = useState<Result<T> | null>(null);
  const ref = useRef(loader);

  useEffect(() => {
    ref.current = loader;
  });

  useEffect(() => {
    if (key === null) return;
    const ctrl = new AbortController();
    const fn = ref.current;

    fn(ctrl.signal)
      .then((data) => {
        if (ctrl.signal.aborted) return;
        setRes({ key, nonce, data, error: null, status: null });
      })
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        setRes({
          key,
          nonce,
          data: null,
          error: isApiError(err) ? err.message : fallback,
          status: isApiError(err) ? err.status : null,
        });
      });

    return () => ctrl.abort();
  }, [key, nonce, fallback]);

  const done = res !== null && res.key === key && res.nonce === nonce;
  const cur = res !== null && res.key === key ? res : null;

  return {
    data: cur ? cur.data : null,
    error: done && cur ? cur.error : null,
    status: done && cur ? cur.status : null,
    loading: key !== null && !done,
    reload: () => setNonce((n) => n + 1),
  };
}
