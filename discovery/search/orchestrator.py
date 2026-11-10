from search.helpers.common import (
    SUPPORTED_TYPES,
    normalize_entity_types,
)
from search.helpers.menu_items import search_menu_items
from search.helpers.posts import search_posts
from search.helpers.users import search_users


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
