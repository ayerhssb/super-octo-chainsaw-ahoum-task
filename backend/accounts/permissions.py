from rest_framework import permissions


class IsCreator(permissions.BasePermission):
    """Allow access only to users with the 'creator' role."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'creator'
        )


class IsOwnerOrReadOnly(permissions.BasePermission):
    """Object-level permission: only the owner can edit."""

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        # Check for common owner fields
        if hasattr(obj, 'creator'):
            return obj.creator == request.user
        if hasattr(obj, 'user'):
            return obj.user == request.user
        return False
