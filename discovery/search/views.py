from indexing.models import PostIndex
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from search.orchestrator import search


class SearchView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        q = request.query_params.get("q", "")
        type_filter = request.query_params.get("type", "posts")

        result = search(query=q, types=type_filter)

        return Response(result)
