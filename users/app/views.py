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
