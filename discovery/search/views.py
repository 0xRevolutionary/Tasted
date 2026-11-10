from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from search.helpers.common import (
    normalize_entity_types,
    normalize_page_number,
    normalize_page_size,
)
from search.orchestrator import search
from search.serializers import (
    MenuItemSearchResultSerializer,
    PaginationSerializer,
    PostSearchResultSerializer,
    UserSearchResultSerializer,
)

ENTITY_SERIALIZERS = {
    "posts": PostSearchResultSerializer,
    "users": UserSearchResultSerializer,
    "menu_items": MenuItemSearchResultSerializer,
}

ORDERING_PARAMS = {
    "posts": "posts_ordering",
    "users": "users_ordering",
    "menu_items": "menu_items_ordering",
}


class SearchView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        try:
            query = self._get_query(request)
            types = normalize_entity_types(
                request.query_params.get("type", "all")
            )
            page = normalize_page_number(
                request.query_params.get("page", 1)
            )
            page_size = normalize_page_size(
                request.query_params.get("page_size", 10)
            )
            orderings = self._get_orderings(request, types)
            results = search(
                query=query,
                types=types,
                orderings=orderings,
                page=page,
                page_size=page_size,
            )
        except ValueError as error:
            return Response(
                {"detail": str(error)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {
                "query": query,
                "types": list(types),
                "results": self._serialize_results(results),
            }
        )

    def _get_query(self, request):
        query = request.query_params.get("q", "")

        if query is None:
            return ""

        if not isinstance(query, str):
            raise ValueError("q must be a string.")

        return query.strip()

    def _get_orderings(self, request, types):
        orderings = {}
        global_ordering = request.query_params.get("ordering")

        if global_ordering:
            for entity_type in types:
                orderings[entity_type] = global_ordering

        for entity_type in types:
            parameter_name = ORDERING_PARAMS[entity_type]
            ordering = request.query_params.get(parameter_name)

            if ordering:
                orderings[entity_type] = ordering

        return orderings

    def _serialize_results(self, results):
        serialized = {}

        for entity_type, page in results.items():
            serializer_class = ENTITY_SERIALIZERS[entity_type]
            serialized[entity_type] = {
                "items": serializer_class(
                    page.object_list,
                    many=True,
                ).data,
                "pagination": PaginationSerializer(
                    {
                        "page": page.number,
                        "page_size": page.paginator.per_page,
                        "total_items": page.paginator.count,
                        "total_pages": page.paginator.num_pages,
                        "has_next": page.has_next(),
                        "has_previous": page.has_previous(),
                    }
                ).data,
            }

        return serialized
