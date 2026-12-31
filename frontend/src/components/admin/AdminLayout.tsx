import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ClipboardList,
  Footprints,
  LogOut,
  Newspaper,
  Package,
  UsersRound,
} from 'lucide-react';
import { useAuth } from '../../context/auth-context';
import { roleLabel } from '../../lib/roles';

export function AdminLayout() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[0.88rem] font-semibold whitespace-nowrap no-underline transition-colors ${
      isActive
        ? 'bg-accent text-white shadow-[0_12px_22px_-14px_rgba(211,84,0,0.95)] hover:text-white'
        : 'text-muted hover:bg-accent-soft hover:text-accent'
    }`;

  const handleSignOut = () => {
    void logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
          <Link
            to="/admin/orders"
            className="flex items-center gap-2.5 text-white no-underline hover:no-underline"
            aria-label="ShoeStore team dashboard"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white">
              <Footprints size={19} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="font-display text-[1.35rem] font-bold tracking-[-0.01em]">ShoeStore</span>
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[0.64rem] font-bold tracking-[0.14em] text-nav-hover uppercase">
              Team
            </span>
          </Link>
          <div className="ml-auto flex flex-wrap items-center gap-3 text-[0.85rem]">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-white/80 no-underline transition-colors hover:text-white hover:no-underline"
            >
              View store
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            {user ? (
              <span className="hidden text-white/90 sm:inline">
                {user.full_name || user.email}
                <span className="ml-2 rounded-full border border-white/20 px-2 py-0.5 text-[0.66rem] font-bold tracking-wide text-nav-hover uppercase">
                  {roleLabel(user.role)}
                </span>
              </span>
            ) : null}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-transparent px-3.5 py-1.5 text-[0.82rem] font-semibold text-white transition-colors hover:border-white/45 hover:bg-white/10"
            >
              <LogOut size={14} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-line bg-card">
        <nav
          aria-label="Dashboard sections"
          className="mx-auto flex max-w-[1200px] gap-1.5 overflow-x-auto px-5 py-2.5"
        >
          <NavLink to="/admin/orders" className={navClass}>
            <ClipboardList size={16} strokeWidth={2.1} aria-hidden="true" />
            Orders
          </NavLink>
          <NavLink to="/admin/digest" className={navClass}>
            <Newspaper size={16} strokeWidth={2.1} aria-hidden="true" />
            Daily digest
          </NavLink>
          {hasRole('admin') ? (
            <NavLink to="/admin/products" className={navClass}>
              <Package size={16} strokeWidth={2.1} aria-hidden="true" />
              Products
            </NavLink>
          ) : null}
          {hasRole('owner') ? (
            <NavLink to="/admin/team" className={navClass}>
              <UsersRound size={16} strokeWidth={2.1} aria-hidden="true" />
              Team
            </NavLink>
          ) : null}
        </nav>
      </div>

      <main id="main-content" className="mx-auto w-full max-w-[1200px] flex-1 px-5 py-8">
        <Outlet />
      </main>
    </div>
  );
}
