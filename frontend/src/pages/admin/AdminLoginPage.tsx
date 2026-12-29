import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { isApiError } from '../../api/client';
import { useAuth } from '../../context/auth-context';
import { ADMIN_INPUT, ADMIN_LABEL } from '../../lib/adminUi';
import { ALERT_ERROR, BTN_BLOCK, BTN_PRIMARY } from '../../lib/ui';

function safeRedirect(value: unknown): string {
  if (typeof value !== 'string') return '/admin/orders';
  if (!value.startsWith('/admin') || value.startsWith('/admin/login')) return '/admin/orders';
  return value;
}

export function AdminLoginPage() {
  const { status, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { from?: unknown } | null;
  const from = safeRedirect(state?.from);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-5">
        <p className="text-muted" role="status">
          Checking your session…
        </p>
      </div>
    );
  }

  if (status === 'authenticated') {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(isApiError(err) ? err.message : 'Could not sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-header-line bg-ink px-5 py-3">
        <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-3">
          <Link
            to="/"
            className="font-display text-[1.4rem] font-bold text-white hover:text-nav-hover hover:no-underline"
          >
            ShoeStore
          </Link>
          <span className="text-[0.75rem] font-bold tracking-[0.14em] text-nav-hover uppercase">
            Team
          </span>
        </div>
      </header>

      <main id="main-content" className="flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-[420px]">
          <div className="rounded-[0.75rem] border border-line bg-card p-7 shadow-card">
            <p className="mb-1 text-[0.75rem] font-bold tracking-[0.14em] text-accent uppercase">
              Team dashboard
            </p>
            <h1 className="mb-2 font-display text-[2rem] leading-[1.15] font-semibold">Sign in</h1>
            <p className="mb-6 text-[0.93rem] text-muted">
              Use your ShoeStore team account to manage orders, the catalogue and the daily
              digest.
            </p>

            {error ? (
              <p className={`${ALERT_ERROR} mb-4`} role="alert">
                {error}
              </p>
            ) : null}

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label htmlFor="login-email" className={ADMIN_LABEL}>
                  Email
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  className={ADMIN_INPUT}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={submitting}
                  autoFocus
                  required
                />
              </div>
              <div className="mb-5">
                <label htmlFor="login-password" className={ADMIN_LABEL}>
                  Password
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  className={ADMIN_INPUT}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={submitting}
                  required
                />
              </div>
              <button type="submit" className={`${BTN_PRIMARY} ${BTN_BLOCK}`} disabled={submitting}>
                {submitting ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          </div>
          <p className="mt-5 text-center text-[0.88rem]">
            <Link to="/">← Back to the store</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
