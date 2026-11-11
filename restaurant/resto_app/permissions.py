from rest_framework.permissions import BasePermission
from django.conf import settings
import hmac

class IsInternalService(BasePermission):

    def has_permission(self, request, view):
        api_key = request.headers.get('X-Internal-Api-Key')

        if not api_key:
            return False

        return hmac.compare_digest(api_key, settings.INTERNAL_API_KEY or '')
