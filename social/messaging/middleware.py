from urllib.parse import parse_qs
from channels.db import database_sync_to_async
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.exceptions import AuthenticationFailed
from uuid import UUID

class TokenUser:
    is_authenticated = True

    def __init__(self, user_id, role):
        self.id = user_id
        self.role = role


class JWTAuthMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        scope = dict(scope)
        scope["user"] = None

        # Extract the token from the URL
        try:
            query_string = scope.get("query_string", b"").decode()
        except UnicodeDecodeError:
            return await self.app(scope, receive, send)

        params = parse_qs(query_string)
        tokens = params.get("token", [])

        if len(tokens) == 1 and tokens[0]:
            try:
                # Verify the JWT using SimpleJWT
                jwt_auth = JWTAuthentication()
                validated_token = await database_sync_to_async(jwt_auth.get_validated_token)(tokens[0])

                user_id = validated_token.get("user_id")
                user_id = str(UUID(str(user_id)))
                role = validated_token.get("role")

                if not user_id or not role:
                    raise AuthenticationFailed("Missing required JWT claims")
                scope["user"] = TokenUser(user_id, role)

            except (AuthenticationFailed, UnicodeError, ValueError):
                pass

        return await self.app(scope, receive, send)