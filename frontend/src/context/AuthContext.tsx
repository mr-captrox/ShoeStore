import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ApiError, isApiError } from '../api/client';
import { getMe, loginRequest, logoutRequest } from '../api/admin';
import {
  clearAuthTokens,
  getAuthTokens,
  setAuthTokens,
  subscribeAuthTokens,
} from '../lib/authSession';
import { hasMinimumRole, isTeamRole } from '../lib/roles';
import type { TeamRole } from '../lib/roles';
import type { AuthUser } from '../types/api';
import { AuthContext } from './auth-context';
import type { AuthContextValue, AuthStatus } from './auth-context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(() =>
    getAuthTokens() ? 'loading' : 'anonymous',
  );
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    return subscribeAuthTokens(() => {
      if (!getAuthTokens()) {
        setUser(null);
        setStatus((prev) => (prev === 'loading' ? prev : 'anonymous'));
      }
    });
  }, []);

  useEffect(() => {
    if (!getAuthTokens()) return;
    const ctrl = new AbortController();

    getMe(ctrl.signal)
      .then((me) => {
        if (ctrl.signal.aborted) return;
        if (!isTeamRole(me.role)) {
          clearAuthTokens();
          setUser(null);
          setStatus('anonymous');
          return;
        }
        setUser(me);
        setStatus('authenticated');
      })
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        if (isApiError(err) && (err.status === 401 || err.status === 403)) {
          clearAuthTokens();
        }
        setUser(null);
        setStatus('anonymous');
      });

    return () => ctrl.abort();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await loginRequest(email.trim().toLowerCase(), password);
    if (!isTeamRole(res.user.role)) {
      try {
        await logoutRequest(res.refresh);
      } catch {
        void 0;
      }
      throw new ApiError(
        'This account does not have team access. Ask the store owner to set up a team account for you.',
        { kind: 'http', status: 403 },
      );
    }
    setAuthTokens({ access: res.access, refresh: res.refresh });
    setUser(res.user);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async () => {
    const tokens = getAuthTokens();
    clearAuthTokens();
    setUser(null);
    setStatus('anonymous');
    if (tokens?.refresh) {
      try {
        await logoutRequest(tokens.refresh);
      } catch {
        return;
      }
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getAuthTokens()) return;
    try {
      const me = await getMe();
      if (isTeamRole(me.role)) setUser(me);
    } catch {
      return;
    }
  }, []);

  const hasRole = useCallback(
    (min: TeamRole) => (user ? hasMinimumRole(user.role, min) : false),
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, login, logout, refreshUser, hasRole }),
    [status, user, login, logout, refreshUser, hasRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
