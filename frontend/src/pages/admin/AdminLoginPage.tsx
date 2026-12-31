import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Footprints, LockKeyhole } from 'lucide-react';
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
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-paper">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,#ffe9d4_0%,transparent_45%),radial-gradient(ellipse_at_90%_100%,#fbe3cf_0%,transparent_45%)]" />
      <div className="bg-grid-warm pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />

      <header className="relative border-b border-white/10 bg-ink/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-5 py-3">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-white no-underline hover:no-underline"
            aria-label="ShoeStore home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white">
              <Footprints size={19} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="font-display text-[1.35rem] leading-none font-bold tracking-[-0.01em]">
              ShoeStore
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[0.64rem] font-bold tracking-[0.14em] text-nav-hover uppercase">
              Team
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[0.84rem] font-semibold text-white/80 no-underline transition-colors hover:text-white hover:no-underline"
          >
            View store
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="main-content" className="relative flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-[430px]">
          <div className="rounded-[2rem] border border-line bg-card p-7 shadow-lift sm:p-9">
            <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <LockKeyhole size={22} strokeWidth={2.1} aria-hidden="true" />
            </span>
            <p className="mb-1 text-[0.74rem] font-bold tracking-[0.16em] text-accent uppercase">
              Team dashboard
            </p>
            <h1 className="m-0 mb-2 font-display text-[2.1rem] leading-[1.08] font-semibold tracking-[-0.03em]">
              Sign in
            </h1>
            <p className="mb-7 text-[0.93rem] leading-relaxed text-muted">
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
              <div className="mb-6">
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
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-semibold no-underline hover:underline"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back to the store
            </Link>
          </p>
        </div>
      </main>

      <footer className="relative py-6 text-center text-[0.78rem] text-muted">
        ShoeStore operations · Agrabad, Chittagong
      </footer>
    </div>
  );
}
