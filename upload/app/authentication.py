from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken
from rest_framework.authentication import BaseAuthentication

class TokenOnlyAuthentication(BaseAuthentication):

    def authenticate(self, request):
        jwt_auth = JWTAuthentication()
        header = jwt_auth.get_header(request)
        if header is None:
            return None

        raw_token = jwt_auth.get_raw_token(header)
        if raw_token is None:
            return None

        validated_token = jwt_auth.get_validated_token(raw_token)
        user_id = validated_token.get('user_id')
        if not user_id:
            raise InvalidToken("Token does not contain a user_id")

        class TokenUser:
            is_authenticated = True
            def __init__(self, uid):
                self.id = uid

        return TokenUser(user_id), validated_token
