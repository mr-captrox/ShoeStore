import type { Role } from '../types/api';

export type TeamRole = Exclude<Role, 'customer'>;

export const ROLE_RANK: Record<Role, number> = {
  customer: 0,
  staff: 1,
  admin: 2,
  owner: 3,
};

export const ROLE_LABELS: Record<Role, string> = {
  owner: 'Owner',
  admin: 'Admin',
  staff: 'Staff',
  customer: 'Customer',
};

export const TEAM_ROLE_OPTIONS: TeamRole[] = ['staff', 'admin', 'owner'];

export const ALL_ROLE_OPTIONS: Role[] = ['staff', 'admin', 'owner', 'customer'];

export function isTeamRole(role: string | null | undefined): role is TeamRole {
  return role === 'staff' || role === 'admin' || role === 'owner';
}

export function hasMinimumRole(role: string | null | undefined, minRole: TeamRole): boolean {
  if (!role) return false;
  const rank = ROLE_RANK[role as Role];
  return typeof rank === 'number' && rank > 0 && rank >= ROLE_RANK[minRole];
}

export function roleLabel(role: string): string {
  return ROLE_LABELS[role as Role] ?? role;
}
