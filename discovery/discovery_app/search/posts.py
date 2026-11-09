from discovery_app.models import PostDocument
from discovery_app.search.common import _apply_text_filter, build_page

ORDERING_OPTIONS = {
    "newest": "-published_at",
    "oldest": "published_at",
    "highest_rated": "-rating",
    "lowest_rated": "rating",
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
