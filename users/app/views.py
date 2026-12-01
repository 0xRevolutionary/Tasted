from django.shortcuts import render
from django.http import HttpResponse
from .models import User
from .models import Follow
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.db import IntegrityError, transaction
from django.db.models import F
from .permissions import IsInternalService
from django.core.validators import validate_email
from django.utils import timezone
from django.shortcuts import get_object_or_404
from datetime import timedelta
import re
import secrets
import uuid

def friend_ids_for(user_id):
    """IDs of users with whom `user_id` has a mutual follow relationship."""
    following_ids = Follow.objects.filter(follower_id=user_id).values('following_id')
    return Follow.objects.filter(
        following_id=user_id,
        follower_id__in=following_ids,
    ).values('follower_id')


def parse_uuid(value):
    """Return `value` as a UUID, or None when it is not a valid UUID."""
    try:
        return uuid.UUID(str(value))
    except (ValueError, TypeError, AttributeError):
        return None

# Create your views here.

class RegisterUser(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        if not hasattr(request.data, 'get'):
            return Response({'err':"invalid request body"}, status=400)
        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')
        role = request.data.get('role')
        if not username or not email or not password or not role:
            return Response({'err':"missing one or more required fields"}, status=400)
        if not all(isinstance(value, str) for value in (username, email, password, role)):
            return Response({'err':"invalid registration data"}, status=400)
        if len(password) < 6 or len(password) > 128:
            return Response({'err':"password must be between 6 and 128 characters"}, status=400)
        username = username.strip().lower()
        if not re.fullmatch(r'[a-z0-9_.]{2,30}', username):
            return Response({'err':"invalid username"}, status=400)
        email = email.strip().lower()
        if len(email) > 254:
            return Response({'err':"invalid email"}, status=400)
        try:
            validate_email(email)
        except:
            return Response({'err':"invalid email"}, status=409)
        role = role.lower()
        if User.objects.filter(username=username).exists():
            return Response({'err':"username already exists"}, status=409)
        if User.objects.filter(email=email).exists():
            return Response({'err':"email already exists"}, status=409)
        if role != "food_lover" and role != "food_business":
            return Response({'err':"invalid role"}, status=409)
        try:
            with transaction.atomic():
                user = User.objects.create_user(username=username, email=email, password=password, follower_count=0, role=role, apiKey=secrets.token_urlsafe(32))
        except IntegrityError:
            return Response({'err':"username or email already exists"}, status=409)
        refresh = RefreshToken.for_user(user)
        refresh['role'] = user.role
        refresh.access_token['role'] = user.role
        return Response({'refresh': str(refresh), 'access': str(refresh.access_token),})

class LoginUser(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        if not hasattr(request.data, 'get'):
            return Response({'err':"invalid request body"}, status=400)
        email = request.data.get('email')
        password = request.data.get('password')
        if not email or not password:
            return Response({'err':"missing one or more required fields"}, status=400)
        if not isinstance(email, str) or not isinstance(password, str):
            return Response({'err':"invalid credentials"}, status=400)
        if len(password) < 6 or len(password) > 128:
            return Response({'err':"password must be between 6 and 128 characters"}, status=400)
        email = email.strip().lower()
        user = authenticate(username=email, password=password)
        if user is None:
            return Response({'err':"invalid credentials"}, status=401)
        refresh = RefreshToken.for_user(user)
        refresh['role'] = user.role
        refresh.access_token['role'] = user.role
        return Response({'refresh': str(refresh), 'access': str(refresh.access_token),})

class UpdateUser(APIView):
    def put(self, request):
        if not hasattr(request.data, 'get'):
            return Response({'err':"invalid request body"}, status=400)
        username = request.data.get('username')
        email = request.data.get('email')
        bio = request.data.get('bio')
        languages = request.data.get('languages')
        cuisine = request.data.get('cuisine')
        price_range = request.data.get('price_range')
        #add avatar later
        #check if i must add role too
        user = request.user
        if username is not None:
            username = str(username).strip().lower()
            if not re.fullmatch(r'[a-z0-9_.]{2,30}', username):
                return Response({'err':'invalid username'}, status=400)
            if username != user.username:
                if User.objects.filter(username=username).exists():
                    return Response({'err':'username already exists'}, status=409)
                user.username = username
        if email is not None:
            email = str(email).strip().lower()
            if len(email) > 254:
                return Response({'err':'invalid email'}, status=400)
            try:
                validate_email(email)
            except:
                return Response({'err':'invalid email'}, status=400)
            if email != user.email:
                if User.objects.filter(email=email).exists():
                    return Response({'err':"email already exists"}, status=409)
                user.email = email
        if bio is not None:
            bio = str(bio)
            if '\x00' in bio:
                return Response({'err':'invalid bio'}, status=400)
            if len(bio) > 500:
                return Response({'err':'bio size too big'}, status=400)
            user.bio = bio
        if languages:
            if not isinstance(languages, str):
                return Response({'err':'invalid languages'}, status=400)
            parsed_languages = [item.strip(' ') for item in languages.split(',')]
            if any('\x00' in item or len(item) > 50 for item in parsed_languages):
                return Response({'err':'invalid languages'}, status=400)
            user.language = parsed_languages
        if cuisine:
            if not isinstance(cuisine, str):
                return Response({'err':'invalid cuisine'}, status=400)
            parsed_cuisine = [item.strip(' ') for item in cuisine.split(',')]
            if any('\x00' in item or len(item) > 50 for item in parsed_cuisine):
                return Response({'err':'invalid cuisine'}, status=400)
            user.cuisine = parsed_cuisine
        if price_range:
            if not isinstance(price_range, str):
                return Response({'err':'invalid price_range'}, status=400)
            try:
                parsed_price_range = list(map(int, price_range.split(',')))
            except ValueError:
                return Response({'err':'invalid price_range'}, status=400)
            # PostgreSQL INTEGER bounds; larger values raise DataError on save.
            if any(value < -2147483648 or value > 2147483647 for value in parsed_price_range):
                return Response({'err':'invalid price_range'}, status=400)
            user.price_range = parsed_price_range
        user.save()
        return Response({'status': 'info updated successfully',})

class ChangeUserPass(APIView):
    def put(self, request):
        if not hasattr(request.data, 'get'):
            return Response({'err':"invalid request body"}, status=400)
        user = request.user
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')
        if not old_password or not new_password:
            return Response({'err':"missing one or more required fields"}, status=400)
        new_password = str(new_password)
        if len(new_password) < 6 or len(new_password) > 128:
            return Response({'err':"password must be between 6 and 128 characters"}, status=400)
        if not user.check_password(old_password):
            return Response({'err':"wrong password"}, status=400)
        user.set_password(new_password)
        user.save()
        return Response({'status': 'password changed successfully',})

class GetUserById(APIView):
    def get(self, request):
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({'err':"missing one or more required fields"}, status=400)
        user_id = parse_uuid(user_id)
        if user_id is None:
            return Response({'err':"invalid user_id"}, status=400)
        user = User.objects.filter(id=user_id).first()
        if not user:
            return Response({'err':"user does not exist"}, status=400)
        # Friends are mutual follows: users this user follows who follow back.
        friend_count = friend_ids_for(user.id).distinct().count()
        is_following = Follow.objects.filter(
            follower_id=request.user.id,
            following_id=user.id,
        ).exists()
        return Response({'username':user.username, 'role':user.role,
                         'email':user.email, 'bio':user.bio, 'avatar_url':user.avatar_url,
                         'follower_count':user.follower_count, 'friend_count':friend_count,
                         'is_following':is_following,
                         'price_range':user.price_range,
                         'language':user.language, 'cuisine':user.cuisine,
                         })

class GetFriends(APIView):
    def get(self, request):
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({'err':"missing one or more required fields"}, status=400)
        user_id = parse_uuid(user_id)
        if user_id is None:
            return Response({'err':"invalid user_id"}, status=400)
        user = User.objects.filter(id=user_id).first()
        if not user:
            return Response({'err':"user does not exist"}, status=400)
        friends = User.objects.filter(id__in=friend_ids_for(user.id)).values(
            'id', 'username', 'role', 'bio', 'avatar_url',
        ).distinct().order_by('username')
        return Response(list(friends))

class GetIdByUsername(APIView):
    def get(self, request):
        username = request.query_params.get('username')
        if not username:
            return Response({'err':"missing one or more required fields"}, status=400)
        user = User.objects.filter(username = username).first()
        if not user:
            return Response({'err':"user does not exist"}, status=400)
        return Response({'id':user.id})

class GetUsers(APIView):
    permission_classes = [IsInternalService]
    def get(self, request):
        users = User.objects.values('id', 'username', 'email', 'role', 'bio', 'avatar_url', 'language', 'cuisine', 'price_range', 'follower_count')
        if not users:
            return Response({'err':"no users found"}, status=400)
        return Response(list(users))

class FollowUser(APIView):
    def post(self, request):
        if not hasattr(request.data, 'get'):
            return Response({'err':"invalid request body"}, status=400)
        followed_id = request.data.get('followed_id')
        if not followed_id:
            return Response({'err':"missing followed"}, status=400)
        try:
            followed_id = uuid.UUID(str(followed_id))
        except (ValueError, TypeError, AttributeError):
            return Response({'err':"invalid followed_id"}, status=400)
        if str(followed_id) == str(request.user.id):
            return Response({'err':"can't follow urself"}, status=400)
        if not User.objects.filter(pk=followed_id).exists():
            return Response({'err':"user does not exist"}, status=404)
        try:
            with transaction.atomic():
                _, created = Follow.objects.get_or_create(
                    follower_id=request.user.id,
                    following_id=followed_id,
                )
                if not created:
                    return Response({'err':"already follows that user"}, status=400)
                User.objects.filter(pk=followed_id).update(follower_count=F('follower_count') + 1)
        except IntegrityError:
            return Response({'err':"already follows that user"}, status=400)
        return Response({'status': 'followed successfully',})

class UnfollowUser(APIView):
    def post(self, request):
        if not hasattr(request.data, 'get'):
            return Response({'err':"invalid request body"}, status=400)
        followed_id = request.data.get('followed_id')
        if not followed_id:
            return Response({'err':"missing followed"}, status=400)
        try:
            followed_id = uuid.UUID(str(followed_id))
        except (ValueError, TypeError, AttributeError):
            return Response({'err':"invalid followed_id"}, status=400)
        with transaction.atomic():
            deleted, _ = Follow.objects.filter(
                follower_id=request.user.id,
                following_id=followed_id,
            ).delete()
            if not deleted:
                return Response({'err':"doesn't follow that user"}, status=400)
            User.objects.filter(pk=followed_id, follower_count__gt=0).update(
                follower_count=F('follower_count') - 1
            )
        return Response({'status': 'unfollowed successfully',})

class UpdateAvatar(APIView):
    permission_classes = [IsInternalService]

    def put(self, request):
        if not hasattr(request.data, 'get'):
            return Response({'err':"invalid request body"}, status=400)
        user_id = request.data.get('id')
        if not user_id:
            return Response({'err':"missing id"}, status=400)
        user_id = parse_uuid(user_id)
        if user_id is None:
            return Response({'err':"invalid id"}, status=400)
        user = User.objects.filter(id=user_id).first()
        if not user:
            return Response({'err':"user does not exist"}, status=404)
        user.avatar_url = request.data.get('avatar_url')
        user.save()
        return Response({'status': 'updated'})

class Heartbeat(APIView):
    def post(self, request):
        request.user.last_seen = timezone.now()
        request.user.save(update_fields=["last_seen"])
        return Response({'status': 'updated'})

    def get(self, request):
        username = request.query_params.get('username')
        if not username:
            return Response({'err':"missing username"}, status=400)
        target = get_object_or_404(User, username=username)
        if target.last_seen is None or timezone.now() - target.last_seen > timedelta(minutes=1):
            return Response({'status': 'offline'})
        return Response({'status': 'online'})


class GenerateApiKey(APIView):

    def post(self, request):
        apiKey = secrets.token_urlsafe(32)   
        request.user.apiKey = apiKey 
        request.user.save()
        return Response({'apiKey': apiKey})

class GetUserByApiKey(APIView):
    permission_classes = [IsInternalService]

    def get(self, request):
        apiKey = request.query_params.get('apiKey')
        user = User.objects.filter(apiKey = apiKey).first()
        if not user:
            return Response({'err':"invalid apiKey"}, status=400)
        return Response({'uuid':user.id})

