import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/auth-context';
import { roleLabel } from '../../lib/roles';

export function AdminLayout() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-[0.4rem] px-3 py-2 text-[0.9rem] font-semibold whitespace-nowrap no-underline transition-colors ${
      isActive ? 'bg-accent text-white hover:text-white' : 'text-muted hover:bg-accent-soft hover:text-accent'
    }`;

  const handleSignOut = () => {
    void logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b border-header-line bg-ink">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
          <Link
            to="/admin/orders"
            className="flex items-center gap-2 text-white hover:no-underline"
            aria-label="ShoeStore team dashboard"
          >
            <span className="font-display text-[1.35rem] font-bold tracking-[-0.01em]">ShoeStore</span>
            <span className="rounded bg-white/10 px-[0.45rem] py-[0.15rem] text-[0.68rem] font-bold tracking-[0.14em] text-nav-hover uppercase">
              Team
            </span>
          </Link>
          <div className="ml-auto flex flex-wrap items-center gap-3 text-[0.85rem]">
            <Link to="/" className="text-white/80 hover:text-white">
              View store
            </Link>
            {user ? (
              <span className="hidden text-white/90 sm:inline">
                {user.full_name || user.email}
                <span className="ml-2 rounded-full border border-white/20 px-2 py-0.5 text-[0.68rem] font-bold tracking-wide text-nav-hover uppercase">
                  {roleLabel(user.role)}
                </span>
              </span>
            ) : null}
            <button
              type="button"
              onClick={handleSignOut}
              className="cursor-pointer rounded-[0.4rem] border border-[#555] bg-transparent px-3 py-[0.35rem] text-[0.82rem] font-semibold text-white hover:border-white/60 hover:bg-white/10"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-line bg-card">
        <nav
          aria-label="Dashboard sections"
          className="mx-auto flex max-w-[1200px] gap-1 overflow-x-auto px-5 py-2"
        >
          <NavLink to="/admin/orders" className={navClass}>
            Orders
          </NavLink>
          <NavLink to="/admin/digest" className={navClass}>
            Daily digest
          </NavLink>
          {hasRole('admin') ? (
            <NavLink to="/admin/products" className={navClass}>
              Products
            </NavLink>
          ) : null}
          {hasRole('owner') ? (
            <NavLink to="/admin/team" className={navClass}>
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
