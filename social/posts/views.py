from django.db import IntegrityError
from django.db.models import Count, Exists, OuterRef

from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError
from rest_framework import mixins, viewsets
from rest_framework.generics import ListAPIView

from .models import Post, Like, Comment
from .serializers import PostSerializer, LikeSerializer, CommentSerializer
from .permissions import IsInternalService, IsOwnerOrReadOnly
from .pagination import PostPagination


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

    def get_queryset(self):
        queryset = Post.objects.annotate(
            likes_count=Count('likes', distinct=True),
            comments_count=Count('comments', distinct=True),
            is_liked=Exists(
                Like.objects.filter(post=OuterRef('pk'), user_id=self.request.user.id)
            ),
        ).order_by('-created_at', '-id')
        restaurant_id = self.request.query_params.get('restaurant_id')
        user_id = self.request.query_params.get('user_id')
        if restaurant_id:
            queryset = queryset.filter(restaurant_id=restaurant_id)
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        return queryset

class CommentViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer

    def perform_create(self, serializer):
        serializer.save(user_id=self.request.user.id)
    def get_queryset(self):
        queryset = Comment.objects.all()
        post_id = self.request.query_params.get('post')
        if post_id:
            queryset = queryset.filter(post_id=post_id)
        return queryset


class LikeViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]
    queryset = Like.objects.all()
    serializer_class = LikeSerializer

    def perform_create(self, serializer):
        try:
            serializer.save(user_id=self.request.user.id)
        except IntegrityError:
            raise ValidationError({"Like": ["You already liked this post"]})

    def get_queryset(self):
        queryset = Like.objects.all()
        post_id = self.request.query_params.get('post')
        if post_id:
            queryset = queryset.filter(post_id=post_id)
        return queryset
