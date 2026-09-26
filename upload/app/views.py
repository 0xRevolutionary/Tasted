from django.shortcuts import render
from rest_framework.views import  APIView
from .models import Avatar
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from .serializers import AvatarSerializer

# Create your views here.

class GetAvatar(APIView):
    parser_classes = [MultiPartParser, FormParser]
    def post(self, request):
            user_id = request.data.get('user_id')
            
            instance, _ = Avatar.objects.get_or_create(user_id=user_id)
            serializer  = AvatarSerializer(instance, data=request.data, partial=True)
            
            if serializer.is_valid():
                serializer.save()
                return Response({'url': request.build_absolute_uri(instance.avatar_pic.url)})
            return Response(serializer.errors, status=400)
