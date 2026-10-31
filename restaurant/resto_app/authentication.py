from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken
from rest_framework.authentication import BaseAuthentication
from uuid import UUID
from rest_framework.exceptions import AuthenticationFailed

class TokenAuthentication(BaseAuthentication):

	def authenticate_header(self, request):
		return "Bearer"

	def authenticate(self, request):
		jwt_auth= JWTAuthentication()
		header = jwt_auth.get_header(request)
		if header is None:
			return None
		raw_token = jwt_auth.get_raw_token(header)
		if raw_token is None:
			return None
		validated_token = jwt_auth.get_validated_token(raw_token)
		user_id = validated_token.get('user_id')
		if user_id is None:
			raise AuthenticationFailed('Invalid token: user_id not found')
		try:
			UUID(user_id, version=4)
		except ValueError:
			raise AuthenticationFailed('Invalid token: user_id is not a valid UUID')
		role = validated_token.get('role')
		class TokenUser:
			is_authenticated =True
			def __init__(self, uid, role=None):
				self.id = uid
				self.role=role
		return TokenUser(user_id,role), validated_token