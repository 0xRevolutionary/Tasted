from django.core.paginator import EmptyPage, Paginator
from django.db.models import Q

from discovery_app.models import DiscoveryDocument

ORDERING_OPTIONS = {
    "newest": "-published_at",
    "oldest": "published_at",
    "highest_rated": "-rating",
    "lowest_rated": "rating",
}


def search_posts(
    query=None,
    user_id=None,
    restaurant_id=None,
    menu_item_id=None,
    min_rating=None,
    ordering="newest",
    page=1,
    page_size=10,
):
    """
    Search and filter Discovery documents.

    All parameters are optional.
    """

    documents = DiscoveryDocument.objects.all()

    # Text search
    if query is not None:
        query = query.strip()

        if not query:
            return DiscoveryDocument.objects.none()

        if query:
            documents = documents.filter(searchable_text__icontains=query)

    # Author filter
    if user_id is not None:
        documents = documents.filter(user_id=user_id)

    # Restaurant filter
    if restaurant_id is not None:
        documents = documents.filter(restaurant_id=restaurant_id)

    # Menu item filter
    if menu_item_id is not None:
        documents = documents.filter(menu_item_id=menu_item_id)

    # Minimum rating filter
    if min_rating is not None:
        documents = documents.filter(rating__gte=min_rating)

    if ordering not in ORDERING_OPTIONS:
        raise ValueError(f"Unsupported ordering: {ordering}")

    documents = documents.order_by(
        ORDERING_OPTIONS[ordering],
        "-id",
    )

    # Pagination
    if page_size < 1:
        raise ValueError("page_size must be greater than 0")

    paginator = Paginator(documents, page_size)

    try:
        page_obj = paginator.page(page)
    except EmptyPage:
        page_obj = paginator.page(paginator.num_pages) if paginator.num_pages else None

    return page_obj
