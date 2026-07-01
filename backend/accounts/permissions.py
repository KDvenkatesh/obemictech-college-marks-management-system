from rest_framework import permissions

class IsAdmin(permissions.BasePermission):
    """
    Allows access only to Admin users.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'ADMIN'
        )

class IsCounselor(permissions.BasePermission):
    """
    Allows access only to Counselor users.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'COUNSELOR'
        )

class IsFaculty(permissions.BasePermission):
    """
    Allows access only to Faculty users.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'FACULTY'
        )

class IsManagement(permissions.BasePermission):
    """
    Allows access only to Management users.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'MANAGEMENT'
        )

class IsAdminOrCounselor(permissions.BasePermission):
    """
    Allows access to Admin and Counselor users.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['ADMIN', 'COUNSELOR']
        )


class IsAdminCounselorOrManagement(permissions.BasePermission):
    """
    Allows access to Admin, Counselor, and Management users.
    """
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role in ['ADMIN', 'COUNSELOR', 'MANAGEMENT']
        )
