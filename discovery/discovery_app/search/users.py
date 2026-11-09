from discovery_app.models import UserDocument
from discovery_app.search.common import _apply_text_filter, build_page

ORDERING_OPTIONS = {
    "username": "username",
    "newest": "-created_at",
    "oldest": "created_at",
}


def search_users(
    query=None,
    ordering="username",
    page=1,
    page_size=10,
):
    """
    Search indexed user profiles.
    """

    documents = UserDocument.objects.all()
    documents = _apply_text_filter(documents, query)

    normalized_ordering = ordering.strip() if ordering else None

    if normalized_ordering not in ORDERING_OPTIONS:
        raise ValueError(f"Unsupported ordering: {ordering}")

    documents = documents.order_by(
        ORDERING_OPTIONS[normalized_ordering],
        "-id",
    )

    return build_page(documents, page, page_size)
