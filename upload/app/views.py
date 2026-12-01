from hmac import compare_digest
from urllib.parse import unquote, urlsplit
from uuid import UUID

from django.conf import settings
from django.shortcuts import render
from rest_framework.views import  APIView
from .models import Avatar, PostImage
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from .serializers import AvatarSerializer
import requests
import os
from .authentication import TokenOnlyAuthentication
from .serializers import PostImageSerializer

# Create your views here.

class SetAvatar(APIView):
    authentication_classes = [TokenOnlyAuthentication]
    parser_classes = [MultiPartParser, FormParser]
    def post(self, request):
            user_id = request.data.get('user_id')
            
            if request.user.id != user_id:
                return Response({'err': 'unauthorized'}, status=401)
            if not request.FILES.get('avatar_pic'):
                return Response({'err': 'avatar_pic is required'}, status=400)
            instance, _ = Avatar.objects.get_or_create(user_id=user_id)
            serializer  = AvatarSerializer(instance, data=request.data, partial=True)
            
            if serializer.is_valid():
                instance.refresh_from_db()
                old_pic = instance.avatar_pic
                serializer.save()
                response = requests.put('http://user-management:8000/api/user/internal/updateAvatar',
                                          json={'id': user_id, 'avatar_url': instance.avatar_pic.url},
                headers={'X-Internal-Api-Key': os.environ.get('INTERNAL_API_KEY')})
                if response.status_code != 200:
                    return Response({'err': 'failed to update user service'}, status=502)
                if old_pic and old_pic.name != instance.avatar_pic.name:
                    old_pic.delete(save=False)
                return Response({'status': 'avatar updated successfully'})
            return Response(serializer.errors, status=400)

class UploadPostImage(APIView):
    authentication_classes = [TokenOnlyAuthentication]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = PostImageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        instance = serializer.save(user_id=request.user.id)
        return Response(
             {
                  'upload_id': instance.id,
                  'image_url': request.build_absolute_uri(instance.image.url)
             },
             status=201,
        )


class DeletePostImage(APIView):
    authentication_classes = []
    permission_classes = []

    def delete(self, request):
        api_key = request.headers.get('X-Internal-Api-Key')
        expected_key = settings.INTERNAL_API_KEY
        if not api_key or not expected_key or not compare_digest(api_key.encode(), expected_key.encode()):
            return Response(status=403)

        photo_url = request.query_params.get('photo_url')
        if not photo_url:
            return Response({'detail': 'A photo URL is required.'}, status=400)

        try:
            user_id = UUID(request.query_params.get('user_id', ''))
            url = urlsplit(photo_url)
        except ValueError:
            return Response({'detail': 'Invalid user ID or photo URL.'}, status=400)

        if url.scheme not in ('http', 'https') or url.hostname not in settings.UPLOAD_MEDIA_HOSTS:
            return Response(status=204)

        path = unquote(url.path)
        if not path.startswith(f'{settings.MEDIA_URL}post_images/'):
            return Response(status=204)

        upload = PostImage.objects.filter(
            user_id=user_id,
            image=path.removeprefix(settings.MEDIA_URL),
        ).first()
        if upload is not None:
            upload.image.delete(save=False)
            upload.delete()

        return Response(status=204)
