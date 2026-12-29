import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/auth-context';
import { ADMIN_BTN_SECONDARY, ADMIN_CARD_PAD, ADMIN_H1 } from '../../lib/adminUi';
import { roleLabel } from '../../lib/roles';
import type { TeamRole } from '../../lib/roles';

interface RequireRoleProps {
  minimum: TeamRole;
}

export function RequireRole({ minimum }: RequireRoleProps) {
  const { user, hasRole } = useAuth();

  if (!hasRole(minimum)) {
    return (
      <div className={`${ADMIN_CARD_PAD} max-w-[580px]`}>
        <p className="mb-1 text-[0.75rem] font-bold tracking-[0.14em] text-accent uppercase">
          Access restricted
        </p>
        <h1 className={ADMIN_H1}>This page needs {roleLabel(minimum)} access</h1>
        <p className="mb-5 text-[0.93rem] text-muted">
          You are signed in as {user ? `${user.email} (${roleLabel(user.role)})` : 'a team member'}.
          Ask an owner if you need a higher access level.
        </p>
        <Link to="/admin/orders" className={ADMIN_BTN_SECONDARY}>
          Back to orders
        </Link>
      </div>
    );
  }

  return <Outlet />;
}
