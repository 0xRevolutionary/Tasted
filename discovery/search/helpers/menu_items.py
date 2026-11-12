from django.db.models import F

from indexing.models import MenuItemDocument
from search.helpers.common import _apply_text_filter, build_page

ORDERING_OPTIONS = {
    "name": "name",
    # Priceless items sort after priced items in either direction.
    "price_low": F("price").asc(nulls_last=True),
    "price_high": F("price").desc(nulls_last=True),
    "newest": "-created_at",
    "oldest": "created_at",
}


def search_menu_items(
    query=None,
    ordering="name",
    page=1,
    page_size=10,
):
    """
    Search indexed menu items.
    """

    documents = MenuItemDocument.objects.all()
    documents = _apply_text_filter(documents, query)

    normalized_ordering = ordering.strip() if ordering else None

    if normalized_ordering not in ORDERING_OPTIONS:
        raise ValueError(f"Unsupported ordering: {ordering}")

    documents = documents.order_by(
        ORDERING_OPTIONS[normalized_ordering],
        "-id",
    )

    return build_page(documents, page, page_size)
