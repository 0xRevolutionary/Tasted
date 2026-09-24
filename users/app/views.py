from django.shortcuts import render
from django.http import HttpResponse
from .models import User
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate

# Create your views here.

class RegisterUser(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')
        #check if i must add role too
        if not username or not email or not password:
            return Response({'err':"missing one or more required fields"}, status=400)
        username = username.lower()
        email = email.lower()
        if User.objects.filter(username=username).exists():
            return Response({'err':"username already exists"}, status=409)
        if User.objects.filter(email=email).exists():
            return Response({'err':"email already exists"}, status=409)
        user = User.objects.create_user(username=username, email=email, password=password, follower_count=0)
        refresh = RefreshToken.for_user(user)
        return Response({'refresh': str(refresh), 'access': str(refresh.access_token),})

class LoginUser(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        if not username or not password:
            return Response({'err':"missing one or more required fields"}, status=400)
        username = username.lower()
        user = authenticate(username=username, password=password)
        if user is None:
            return Response({'err':"invalid credentials"}, status=401)
        refresh = RefreshToken.for_user(user)
        return Response({'refresh': str(refresh), 'access': str(refresh.access_token),})

class UpdateUser(APIView):
    def put(self, request):
        username = request.data.get('username')
        email = request.data.get('email')
        bio = request.data.get('bio')
        languages = request.data.get('languages')
        cuisine = request.data.get('cuisine')
        price_range = request.data.get('price_range')
        #add avatar later
        #check if i must add role too
        user = request.user
        if username and username != user.username:
            username = username.lower()
            if User.objects.filter(username=username).exists():
                return Response({'err':'username already exists'}, status=409)
            user.username = username
        if email:
            email = email.lower()
            if User.objects.filter(email=email).exists():
                return Response({'err':"email already exists"}, status=409)
            user.email = email
        if bio:
            if len(bio) > 500:
                return Response({'err':'bio size too big'}, status=409)
            user.bio = bio
        if languages:
            user.language = [item.strip(' ') for item in languages.split(',')]
        if cuisine:
            user.cuisine = [item.strip(' ') for item in cuisine.split(',')]
        if price_range:
            user.price_range = list(map(int, price_range.split(',')))
        user.save()
        return Response({'status': 'info updated successfully',})

class ChangeUserPass(APIView):
    def put(self, request):
        user = request.user
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')
        if not old_password or not new_password:
            return Response({'err':"missing one or more required fields"}, status=400)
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
        user = User.objects.filter(id = user_id).first()
        if not user:
            return Response({'err':"user does not exist"}, status=400)
        return Response({'username':user.username, 'role':user.role,
                         'email':user.email, 'bio':user.bio,
                         'language':user.language, 'cuisine':user.cuisine,
                         }) #add avatar later


