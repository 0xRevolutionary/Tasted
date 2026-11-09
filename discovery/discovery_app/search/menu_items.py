from discovery_app.models import MenuItemDocument
from discovery_app.search.common import _apply_text_filter, build_page

ORDERING_OPTIONS = {
    "name": "name",
    "price_low": "price",
    "price_high": "-price",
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
