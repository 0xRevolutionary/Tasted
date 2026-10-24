from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated

from .models import PostIndex


class FeedView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Basic feed - return posts in reverse chronological order
        posts = PostIndex.objects.all()[:20]
        items = []
        for post in posts:
            items.append({
                "id": str(post.post_id),
                "user_id": str(post.user_id),
                "restaurant_id": str(post.restaurant_id),
                "menu_item_id": str(post.menu_item_id) if post.menu_item_id else None,
                "photo_url": post.photo_url,
                "caption": post.caption,
                "like_count": post.like_count,
                "created_at": post.created_at,
            })
        return Response({"items": items, "next_cursor": None})


class SearchView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        q = request.query_params.get('q', '')
        type_filter = request.query_params.get('type', 'posts')
        # Basic implementation
        return Response({"items": []})


class RecommendationsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"items": []})
