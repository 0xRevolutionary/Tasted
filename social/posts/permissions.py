import hmac

from django.conf import settings
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsInternalService(BasePermission):
    def has_permission(self, request, view):
        api_key = request.headers.get('X-Internal-Api-Key')
        expected_key = settings.INTERNAL_API_KEY
        if not api_key or not expected_key:
            return False
        return hmac.compare_digest(api_key.encode('utf-8'), expected_key.encode('utf-8'))


class IsOwnerOrReadOnly(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        return str(obj.user_id) == str(request.user.id)
