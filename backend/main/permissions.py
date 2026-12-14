from rest_framework.permissions import BasePermission
class IsTrainer(BasePermission):
    def has_permission(self, request, view):
        return request.user.profile.role=="trainer"
class IsClient(BasePermission):
    def has_permission(self, request, view):
        return request.user.profile.role=="client"
class IsTrainerOrClient(BasePermission):
    def has_permission(self, request, view):
        return request.user.profile.role in ["trainer", "client"]