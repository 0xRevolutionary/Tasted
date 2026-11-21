from uuid import UUID

from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.authentication import JWTAuthentication


class TokenUser:
    """Lightweight authenticated user built from the shared JWT claims."""

    is_authenticated = True
    is_anonymous = False

    def __init__(self, user_id: str, role: str | None = None) -> None:
        self.id = user_id
        self.pk = user_id
        self.role = role

    def __str__(self) -> str:
        return self.id


class TokenAuthentication(BaseAuthentication):
    """Validates the same SimpleJWT access token issued by the Users service.

    Healthcare has no local user table, so the token is validated for its
    signature and the user id is used directly as a reference.
    """

    def authenticate_header(self, request) -> str:
        return "Bearer"

    def authenticate(self, request):
        jwt_auth = JWTAuthentication()
        header = jwt_auth.get_header(request)
        if header is None:
            return None

        raw_token = jwt_auth.get_raw_token(header)
        if raw_token is None:
            return None

        validated_token = jwt_auth.get_validated_token(raw_token)
        user_id = validated_token.get("user_id")
        if user_id is None:
            raise AuthenticationFailed("Invalid token: user_id not found")

        try:
            UUID(str(user_id))
        except (ValueError, TypeError, AttributeError):
            raise AuthenticationFailed("Invalid token: user_id is not a valid UUID")

        return TokenUser(str(user_id), validated_token.get("role")), validated_token
