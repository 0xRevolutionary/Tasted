import re
from urllib.error import URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

from django.conf import settings
from django.db.models import Count, Exists, OuterRef

from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import APIException, ValidationError
from rest_framework import mixins, serializers, viewsets
from rest_framework.generics import ListAPIView
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Post, Like, Comment
from .serializers import PostSerializer, LikeSerializer, CommentSerializer
from .permissions import IsInternalService, IsOwnerOrReadOnly
from .pagination import PostPagination


class UploadServiceUnavailable(APIException):
    status_code = 503
    default_detail = 'Could not delete the post image. Please try again.'


def _get_uuid_filter(query_params, name):
    value = query_params.get(name)
    if not value:
        return None
    try:
        return serializers.UUIDField().run_validation(value)
    except ValidationError as exc:
        raise ValidationError({name: exc.detail}) from exc


class InternalPostListView(ListAPIView):
    authentication_classes = []
    permission_classes = [IsInternalService]
    queryset = Post.objects.all()
    serializer_class = PostSerializer
    pagination_class = None


class PostViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]
    queryset = Post.objects.all()
    serializer_class = PostSerializer
    pagination_class = PostPagination

    def perform_create(self, serializer):
        if self.request.user.role not in Post.PostType.values:
            raise ValidationError({"PostType": ["Invalid PostType"]})
        post = serializer.save(user_id=self.request.user.id, post_type=self.request.user.role)
        serializer.instance = Post.objects.annotate(
            likes_count=Count('likes', distinct=True),
            comments_count=Count('comments', distinct=True),
            is_liked=Exists(
                Like.objects.filter(post=OuterRef('pk'), user_id=self.request.user.id)
            ),
        ).get(pk=post.pk)

    def perform_destroy(self, instance):
        try:
            photo_path = urlsplit(instance.photo_url).path
        except ValueError:
            photo_path = ''

        if photo_path.startswith('/media/post_images/') and not Post.objects.filter(
            photo_url__regex=rf'{re.escape(photo_path)}([?#].*)?$',
        ).exclude(pk=instance.pk).exists():
            query = urlencode({'photo_url': instance.photo_url, 'user_id': str(instance.user_id)})
            request = Request(
                f"{settings.UPLOAD_SERVICE_URL.rstrip('/')}/internal/post-images/?{query}",
                headers={'X-Internal-Api-Key': settings.INTERNAL_API_KEY or ''},
                method='DELETE',
            )
            try:
                with urlopen(request, timeout=5) as response:
                    if response.status != 204:
                        raise UploadServiceUnavailable()
            except (URLError, OSError) as exc:
                raise UploadServiceUnavailable() from exc

        super().perform_destroy(instance)

    def get_queryset(self):
        queryset = Post.objects.annotate(
            likes_count=Count('likes', distinct=True),
            comments_count=Count('comments', distinct=True),
            is_liked=Exists(
                Like.objects.filter(post=OuterRef('pk'), user_id=self.request.user.id)
            ),
        ).order_by('-created_at', '-id')
        restaurant_id = _get_uuid_filter(self.request.query_params, 'restaurant_id')
        user_id = _get_uuid_filter(self.request.query_params, 'user_id')
        if restaurant_id is not None:
            queryset = queryset.filter(restaurant_id=restaurant_id)
        if user_id is not None:
            queryset = queryset.filter(user_id=user_id)
        return queryset

    @action(detail=True, methods=['post', 'delete'], permission_classes=[IsAuthenticated])
    def like(self, request, pk=None):
        post = self.get_object()
        if request.method == 'POST':
            Like.objects.get_or_create(post=post, user_id=request.user.id)
        else:
            Like.objects.filter(post=post, user_id=request.user.id).delete()
        return Response({
            'is_liked': request.method == 'POST',
            'likes_count': post.likes.count(),
        })

class CommentViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer

    def perform_create(self, serializer):
        serializer.save(user_id=self.request.user.id)
    def get_queryset(self):
        queryset = Comment.objects.all()
        post_id = _get_uuid_filter(self.request.query_params, 'post')
        if post_id is not None:
            queryset = queryset.filter(post_id=post_id)
        return queryset


class LikeViewSet(
    mixins.ListModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [IsAuthenticated]
    queryset = Like.objects.all()
    serializer_class = LikeSerializer

    def get_queryset(self):
        queryset = Like.objects.order_by('created_at', '-id')
        post_id = _get_uuid_filter(self.request.query_params, 'post')
        if post_id is not None:
            queryset = queryset.filter(post_id=post_id)
        return queryset
