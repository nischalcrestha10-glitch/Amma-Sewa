from rest_framework.permissions import BasePermission

from .models import UserProfile


def user_role(user):
    if not user or not user.is_authenticated or not hasattr(user, 'profile'):
        return None
    return user.profile.role


def has_role(user, *roles):
    return user_role(user) in roles


class IsMother(BasePermission):
    def has_permission(self, request, view):
        return has_role(request.user, UserProfile.ROLE_MOTHER)


class IsFCHV(BasePermission):
    def has_permission(self, request, view):
        return has_role(request.user, UserProfile.ROLE_FCHV)


class IsHealthPostStaff(BasePermission):
    def has_permission(self, request, view):
        return has_role(request.user, UserProfile.ROLE_STAFF)
