from django.shortcuts import render
from rest_framework.views import  APIView
from .models import Avatar
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from .serializers import AvatarSerializer
import requests
import os

# Create your views here.

class SetAvatar(APIView):
    parser_classes = [MultiPartParser, FormParser]
    def post(self, request):
            user_id = request.data.get('user_id')
            
            instance, _ = Avatar.objects.get_or_create(user_id=user_id)
            serializer  = AvatarSerializer(instance, data=request.data, partial=True)
            
            if serializer.is_valid():
                instance.refresh_from_db()
                serializer.save()
                response = requests.put('http://user-management:8000/internal/updateAvatar',
                                          json={'id': user_id, 'avatar_url': request.build_absolute_uri(instance.avatar_pic.url)},
                headers={'X-Internal-Api-Key': os.environ.get('INTERNAL_API_KEY')})
                return Response({'status': 'avatar updated successfully'})
            return Response(serializer.errors, status=400)
