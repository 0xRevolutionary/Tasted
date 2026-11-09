from discovery_app.search.common import (
    SUPPORTED_TYPES,
    normalize_entity_types,
)
from discovery_app.search.menu_items import search_menu_items
from discovery_app.search.posts import search_posts
from discovery_app.search.users import search_users


def search(
    query=None,
    types=None,
    ordering="newest",
    page=1,
    page_size=10,
):
    """
    Search across posts, users, and menu items.
    """

    normalized_types = normalize_entity_types(types)

    entity_searches = {
        "posts": search_posts,
        "users": search_users,
        "menu_items": search_menu_items,
    }

    results = {
        entity_type: entity_searches[entity_type](
            query=query,
            ordering=ordering,
            page=page,
            page_size=page_size,
        )
        for entity_type in normalized_types
    }

    return results
