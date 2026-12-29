import { useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ADMIN_PAGE_SIZE,
  createAdminUser,
  deactivateAdminUser,
  getAdminUsers,
  updateAdminUser,
} from '../../api/admin';
import { isApiError } from '../../api/client';
import { Pagination } from '../../components/admin/Pagination';
import { useAuth } from '../../context/auth-context';
import { useApiResource } from '../../hooks/useApiResource';
import {
  ADMIN_BADGE_INFO,
  ADMIN_BADGE_MUTED,
  ADMIN_BADGE_PURPLE,
  ADMIN_BADGE_SUCCESS,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_PAD,
  ADMIN_CHECKBOX,
  ADMIN_ERROR,
  ADMIN_FIELD,
  ADMIN_FILTER_BAR,
  ADMIN_H1,
  ADMIN_HINT,
  ADMIN_INPUT,
  ADMIN_LABEL,
  ADMIN_LINK_BUTTON,
  ADMIN_LINK_BUTTON_DANGER,
  ADMIN_PAGE_HEAD,
  ADMIN_ROW,
  ADMIN_TABLE,
  ADMIN_TABLE_WRAP,
  ADMIN_TD,
  ADMIN_TH,
} from '../../lib/adminUi';
import { formatDateTime } from '../../lib/format';
import { ALL_ROLE_OPTIONS, TEAM_ROLE_OPTIONS, isTeamRole, roleLabel } from '../../lib/roles';
import type { TeamRole } from '../../lib/roles';
import { ALERT_ERROR, ALERT_SUCCESS } from '../../lib/ui';
import { readPageParam } from '../../lib/urlParams';
import type {
  PaginatedResponse,
  Role,
  TeamUser,
  TeamUserCreatePayload,
  TeamUserUpdatePayload,
} from '../../types/api';

const ROLE_BADGES: Record<string, string> = {
  owner: ADMIN_BADGE_PURPLE,
  admin: ADMIN_BADGE_INFO,
  staff: ADMIN_BADGE_MUTED,
  customer: ADMIN_BADGE_MUTED,
};

interface TeamMemberFormProps {
  member: TeamUser | null;
  isSelf: boolean;
  onCancel: () => void;
  onSaved: (message: string, options: { self: boolean; search?: string }) => void;
}

function TeamMemberForm({ member, isSelf, onCancel, onSaved }: TeamMemberFormProps) {
  const isEdit = member !== null;
  const [fullName, setFullName] = useState(member?.full_name ?? '');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>(member?.role ?? 'staff');
  const [password, setPassword] = useState('');
  const [isActive, setIsActive] = useState(member?.is_active ?? true);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const clearError = (field: string) => {
    setErrors((previous) => {
      if (!(field in previous)) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const fieldError = (field: string) => {
    const messages = errors[field];
    if (!messages || messages.length === 0) return null;
    return (
      <p className={ADMIN_ERROR} role="alert">
        {messages.join(' ')}
      </p>
    );
  };

  const roleOptions = isEdit ? ALL_ROLE_OPTIONS : TEAM_ROLE_OPTIONS;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const local: Record<string, string[]> = {};
    if (fullName.trim().length < 2) {
      local.full_name = ['Enter the team member’s full name.'];
    }
    const trimmedEmail = email.trim().toLowerCase();
    if (!isEdit) {
      if (!trimmedEmail) local.email = ['Enter an email address.'];
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        local.email = ['Enter a valid email address.'];
      }
      if (!password) local.password = ['Choose a starting password.'];
    }
    if (Object.keys(local).length > 0) {
      setErrors(local);
      return;
    }

    setSaving(true);
    try {
      if (isEdit && member) {
        const payload: TeamUserUpdatePayload = { full_name: fullName.trim() };
        if (!isSelf) {
          payload.role = role;
          payload.is_active = isActive;
        }
        if (password) payload.password = password;
        const updated = await updateAdminUser(member.id, payload);
        onSaved(`Updated ${updated.email}.`, { self: isSelf });
      } else {
        const payload: TeamUserCreatePayload = {
          email: trimmedEmail,
          full_name: fullName.trim(),
          role: (isTeamRole(role) ? role : 'staff') as TeamRole,
          password,
          is_active: isActive,
        };
        const created = await createAdminUser(payload);
        onSaved(`Created ${created.email} as ${roleLabel(created.role)}.`, {
          self: false,
          search: created.email,
        });
      }
    } catch (err) {
      if (isApiError(err)) {
        setErrors(err.fieldErrors);
        const top =
          err.fieldErrors.non_field_errors?.[0] ??
          err.fieldErrors.detail?.[0] ??
          (Object.keys(err.fieldErrors).length === 0 ? err.message : null);
        setFormError(top);
      } else {
        setFormError('Could not save this team member. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className={`${ADMIN_CARD_PAD} mb-5`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="mb-1 text-[1.15rem] font-semibold">
            {isEdit ? 'Edit team member' : 'New team member'}
          </h2>
          <p className="m-0 text-[0.88rem] text-muted">
            {isEdit
              ? member?.email
              : 'They can sign in to the dashboard as soon as the account is created.'}
          </p>
        </div>
      </div>

      {formError ? (
        <p className={`${ALERT_ERROR} mb-4`} role="alert">
          {formError}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <div className={ADMIN_FIELD}>
          <label htmlFor="team-full-name" className={ADMIN_LABEL}>
            Full name
          </label>
          <input
            id="team-full-name"
            className={ADMIN_INPUT}
            value={fullName}
            onChange={(event) => {
              setFullName(event.target.value);
              clearError('full_name');
            }}
            disabled={saving}
            aria-invalid={errors.full_name ? true : undefined}
            autoFocus
            required
          />
          {fieldError('full_name')}
        </div>

        {isEdit ? (
          <div className={ADMIN_FIELD}>
            <span className={ADMIN_LABEL}>Email</span>
            <p className="m-0 rounded-[0.45rem] border border-line bg-well px-[0.7rem] py-[0.55rem] text-[0.92rem] text-muted">
              {member?.email}
            </p>
            <p className={ADMIN_HINT}>Email addresses can’t be changed after the account is created.</p>
          </div>
        ) : (
          <div className={ADMIN_FIELD}>
            <label htmlFor="team-email" className={ADMIN_LABEL}>
              Email
            </label>
            <input
              id="team-email"
              type="email"
              autoComplete="off"
              className={ADMIN_INPUT}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearError('email');
              }}
              disabled={saving}
              aria-invalid={errors.email ? true : undefined}
              required
            />
            {fieldError('email')}
          </div>
        )}

        <div className={ADMIN_FIELD}>
          <label htmlFor="team-role" className={ADMIN_LABEL}>
            Role
          </label>
          <select
            id="team-role"
            className={ADMIN_INPUT}
            value={role}
            onChange={(event) => {
              setRole(event.target.value as Role);
              clearError('role');
            }}
            disabled={saving || (isEdit && isSelf)}
            aria-invalid={errors.role ? true : undefined}
          >
            {roleOptions.map((option) => (
              <option key={option} value={option}>
                {roleLabel(option)}
              </option>
            ))}
          </select>
          {isEdit && isSelf ? (
            <p className={ADMIN_HINT}>You can’t change your own role.</p>
          ) : (
            <p className={ADMIN_HINT}>
              Staff: orders and digest. Admin: also products. Owner: also team.
            </p>
          )}
          {fieldError('role')}
        </div>

        <div className={ADMIN_FIELD}>
          <label htmlFor="team-password" className={ADMIN_LABEL}>
            {isEdit ? 'New password (optional)' : 'Starting password'}
          </label>
          <input
            id="team-password"
            type="password"
            autoComplete="new-password"
            className={ADMIN_INPUT}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              clearError('password');
            }}
            disabled={saving}
            aria-invalid={errors.password ? true : undefined}
            required={!isEdit}
          />
          <p className={ADMIN_HINT}>
            {isEdit
              ? 'Leave blank to keep the current password. Strong passwords are at least 8 characters.'
              : 'Use at least 8 characters, avoiding common or all-number passwords.'}
          </p>
          {fieldError('password')}
        </div>
      </div>

      <div className="mb-5 flex items-start gap-2.5">
        <input
          id="team-active"
          type="checkbox"
          className={`${ADMIN_CHECKBOX} mt-0.5`}
          checked={isActive}
          onChange={(event) => {
            setIsActive(event.target.checked);
            clearError('is_active');
          }}
          disabled={saving || (isEdit && isSelf)}
        />
        <div>
          <label htmlFor="team-active" className="text-[0.9rem] font-semibold">
            Account active
          </label>
          <p className={ADMIN_HINT}>
            {isEdit && isSelf
              ? 'You can’t deactivate your own account.'
              : 'Inactive accounts can’t sign in or use the dashboard, but keep their history.'}
          </p>
          {fieldError('is_active')}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={ADMIN_BTN_PRIMARY} disabled={saving}>
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create account'}
        </button>
        <button type="button" className={ADMIN_BTN_SECONDARY} onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}

type PanelState = { mode: 'create' } | { mode: 'edit'; member: TeamUser } | null;

export function AdminTeamPage() {
  const { user, refreshUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';
  const page = readPageParam(searchParams.get('page'));

  const resource = useApiResource<PaginatedResponse<TeamUser>>(
    JSON.stringify(['team', search, page]),
    (signal) => getAdminUsers({ search: search || undefined, page }, signal),
    'Could not load the team. Please try again.',
  );
  const { data, loading, error: loadError, reload } = resource;

  const [panel, setPanel] = useState<PanelState>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deactivatingId, setDeactivatingId] = useState<number | null>(null);

  const currentUserId = user?.id;

  const applyFilters = (next: { search?: string; page?: number }) => {
    const nextSearch = next.search !== undefined ? next.search : search;
    const nextPage = next.page !== undefined ? next.page : 1;
    const params = new URLSearchParams();
    if (nextSearch) params.set('search', nextSearch);
    if (nextPage > 1) params.set('page', String(nextPage));
    setSearchParams(params);
  };

  const scrollToTop = () => {
    window.scrollTo(0, 0);
  };

  const openCreate = () => {
    setNotice(null);
    setActionError(null);
    setPanel({ mode: 'create' });
    scrollToTop();
  };

  const openEdit = (member: TeamUser) => {
    setNotice(null);
    setActionError(null);
    setPanel({ mode: 'edit', member });
    scrollToTop();
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setNotice(null);
    setActionError(null);
    applyFilters({ search: String(formData.get('search') ?? '').trim() });
  };

  const clearSearch = () => {
    setNotice(null);
    setActionError(null);
    applyFilters({ search: '' });
  };

  const handleSaved = (message: string, options: { self: boolean; search?: string }) => {
    setPanel(null);
    setNotice(message);
    setActionError(null);
    if (options.self) void refreshUser();
    if (options.search !== undefined) {
      if (search !== options.search) {
        applyFilters({ search: options.search });
      } else {
        reload();
      }
      return;
    }
    reload();
  };

  const handleDeactivate = async (member: TeamUser) => {
    const confirmed = window.confirm(
      `Deactivate ${member.email}? They will no longer be able to sign in or use the dashboard. You can reactivate the account later by editing it.`,
    );
    if (!confirmed) return;
    setNotice(null);
    setActionError(null);
    setDeactivatingId(member.id);
    try {
      await deactivateAdminUser(member.id);
      setNotice(`Deactivated ${member.email}.`);
      reload();
    } catch (err) {
      setActionError(isApiError(err) ? err.message : 'Could not deactivate this account.');
    } finally {
      setDeactivatingId(null);
    }
  };

  return (
    <div>
      <div className={ADMIN_PAGE_HEAD}>
        <div>
          <h1 className={ADMIN_H1}>Team</h1>
          <p className="mb-0 max-w-[46rem] text-[0.95rem] text-muted">
            Staff handle orders and the daily digest, admins also manage the catalogue, and owners
            manage everything — including team access.
          </p>
        </div>
        <button
          type="button"
          className={ADMIN_BTN_PRIMARY}
          onClick={openCreate}
          disabled={panel?.mode === 'create'}
        >
          New team member
        </button>
      </div>

      {notice ? (
        <p className={`${ALERT_SUCCESS} mb-4`} role="status">
          {notice}
        </p>
      ) : null}
      {actionError ? (
        <p className={`${ALERT_ERROR} mb-4`} role="alert">
          {actionError}
        </p>
      ) : null}

      {panel ? (
        <TeamMemberForm
          key={panel.mode === 'edit' ? `edit-${panel.member.id}` : 'create'}
          member={panel.mode === 'edit' ? panel.member : null}
          isSelf={panel.mode === 'edit' && panel.member.id === currentUserId}
          onCancel={() => setPanel(null)}
          onSaved={handleSaved}
        />
      ) : null}

      <div className={ADMIN_FILTER_BAR}>
        <form onSubmit={handleSearch} className="flex min-w-[240px] flex-1 flex-wrap items-end gap-2">
          <div className="min-w-[200px] flex-1">
            <label htmlFor="team-search" className={ADMIN_LABEL}>
              Search
            </label>
            <input
              key={search}
              id="team-search"
              name="search"
              type="search"
              className={ADMIN_INPUT}
              placeholder="Name or email"
              defaultValue={search}
            />
          </div>
          <button type="submit" className={ADMIN_BTN_SECONDARY}>
            Search
          </button>
        </form>
        <button
          type="button"
          className={ADMIN_BTN_SECONDARY}
          onClick={reload}
          disabled={loading}
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
        {search ? (
          <button type="button" className={ADMIN_BTN_SECONDARY} onClick={clearSearch}>
            Clear search
          </button>
        ) : null}
      </div>

      {loadError ? (
        <div className={`${ALERT_ERROR} mb-4 flex flex-wrap items-center gap-3`} role="alert">
          <span>{loadError}</span>
          <button type="button" className="cursor-pointer font-semibold underline" onClick={reload}>
            Try again
          </button>
        </div>
      ) : null}

      {loading && !data ? (
        <p className="my-4 text-muted" role="status">
          Loading team…
        </p>
      ) : data && data.results.length > 0 ? (
        <>
          <div className={ADMIN_TABLE_WRAP}>
            <table className={ADMIN_TABLE}>
              <thead>
                <tr>
                  <th className={ADMIN_TH}>Member</th>
                  <th className={ADMIN_TH}>Role</th>
                  <th className={ADMIN_TH}>Status</th>
                  <th className={ADMIN_TH}>Last sign-in</th>
                  <th className={`${ADMIN_TH} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((member) => {
                  const isSelf = member.id === currentUserId;
                  const deactivating = deactivatingId === member.id;
                  return (
                    <tr key={member.id} className={ADMIN_ROW}>
                      <td className={ADMIN_TD}>
                        <div className="font-semibold">
                          {member.full_name || '—'}
                          {isSelf ? (
                            <span className="ml-2 text-[0.76rem] font-normal text-muted">
                              (you)
                            </span>
                          ) : null}
                        </div>
                        <div className="break-all text-[0.8rem] text-muted">{member.email}</div>
                      </td>
                      <td className={ADMIN_TD}>
                        <span className={ROLE_BADGES[member.role] ?? ADMIN_BADGE_MUTED}>
                          {roleLabel(member.role)}
                        </span>
                      </td>
                      <td className={ADMIN_TD}>
                        <span className={member.is_active ? ADMIN_BADGE_SUCCESS : ADMIN_BADGE_MUTED}>
                          {member.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className={`${ADMIN_TD} whitespace-nowrap text-muted`}>
                        {formatDateTime(member.last_login) || 'Never'}
                      </td>
                      <td className={`${ADMIN_TD} text-right whitespace-nowrap`}>
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            className={ADMIN_LINK_BUTTON}
                            onClick={() => openEdit(member)}
                          >
                            Edit
                          </button>
                          {member.is_active && !isSelf ? (
                            <button
                              type="button"
                              className={ADMIN_LINK_BUTTON_DANGER}
                              onClick={() => void handleDeactivate(member)}
                              disabled={deactivatingId !== null}
                            >
                              {deactivating ? 'Deactivating…' : 'Deactivate'}
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            pageSize={ADMIN_PAGE_SIZE}
            count={data.count}
            onPageChange={(next) => applyFilters({ page: next })}
          />
          {loading ? (
            <p className="mt-2 text-[0.8rem] text-muted" role="status">
              Updating…
            </p>
          ) : null}
        </>
      ) : data ? (
        <div className={`${ADMIN_CARD_PAD} text-center`}>
          <p className="mb-2 text-[1rem] font-semibold">
            {search ? 'No team members match that search.' : 'No team members yet.'}
          </p>
          <p className="m-0 text-[0.9rem] text-muted">
            {search
              ? 'Try a different name or email, or clear the search.'
              : 'Create an account so someone can help manage the store.'}
          </p>
        </div>
      ) : null}
    </div>
  );
}
