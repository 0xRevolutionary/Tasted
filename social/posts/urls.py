from django.urls import path

from rest_framework.routers import DefaultRouter
from .views import PostViewSet, CommentViewSet, LikeViewSet, InternalPostListView

router = DefaultRouter()
router.register('posts', PostViewSet)
router.register('comments', CommentViewSet)
router.register('likes', LikeViewSet)

urlpatterns = [
    path('internal/posts/', InternalPostListView.as_view(), name='internal-post-list'),
] + router.urls


"""
A ModelViewSet supports 5 actions, and DRF maps them to HTTP verbs on two different URL shapes:

GET    /posts/        → list
POST   /posts/        → create
GET    /posts/<pk>/   → retrieve
PUT    /posts/<pk>/   → update
PATCH  /posts/<pk>/   → partial_update
DELETE /posts/<pk>/   → destroy

router.register('posts', PostViewSet) generates all 5 actions automatically, in one line.
"""
