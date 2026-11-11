from django.db.models import F

from indexing.models import PostDocument
from search.helpers.common import _apply_text_filter, build_page

ORDERING_OPTIONS = {
    "newest": "-published_at",
    "oldest": "published_at",
    # Unrated posts should not outrank rated posts in either direction.
    "highest_rated": F("rating").desc(nulls_last=True),
    "lowest_rated": F("rating").asc(nulls_last=True),
}


def search_posts(
    query=None,
    ordering="newest",
    page=1,
    page_size=10,
):
    """
    Search indexed post records.
    """

    documents = PostDocument.objects.all()
    documents = _apply_text_filter(documents, query)

    normalized_ordering = ordering.strip() if ordering else None

    if normalized_ordering not in ORDERING_OPTIONS:
        raise ValueError(f"Unsupported ordering: {ordering}")

    documents = documents.order_by(
        ORDERING_OPTIONS[normalized_ordering],
        "-id",
    )

    return build_page(documents, page, page_size)
