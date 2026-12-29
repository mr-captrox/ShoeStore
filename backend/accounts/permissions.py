from rest_framework.permissions import BasePermission

from .models import Role

ROLE_RANK = {Role.STAFF: 1, Role.ADMIN: 2, Role.OWNER: 3}


def is_team_member(user) -> bool:
    return bool(
        user
        and getattr(user, "is_authenticated", False)
        and getattr(user, "is_active", False)
        and getattr(user, "role", None) in ROLE_RANK
    )


def has_min_role(user, min_role: str) -> bool:
    return is_team_member(user) and ROLE_RANK[user.role] >= ROLE_RANK[min_role]


class IsStaffMember(BasePermission):
    message = "A team account (staff, admin or owner) is required."

    def has_permission(self, request, view):
        return is_team_member(request.user)


class IsAdmin(BasePermission):
    message = "An admin or owner account is required."

    def has_permission(self, request, view):
        return has_min_role(request.user, Role.ADMIN)


class IsOwner(BasePermission):
    message = "Only the store owner can do that."

    def has_permission(self, request, view):
        return has_min_role(request.user, Role.OWNER)
