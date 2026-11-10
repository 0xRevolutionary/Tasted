from search.helpers.common import normalize_entity_types
from search.helpers.menu_items import search_menu_items
from search.helpers.posts import search_posts
from search.helpers.users import search_users

DEFAULT_ORDERINGS = {
    "posts": "newest",
    "users": "username",
    "menu_items": "name",
}


def search(
    query=None,
    types=None,
    ordering=None,
    orderings=None,
    page=1,
    page_size=10,
):
    """
    Search across posts, users, and menu items.

    ``ordering`` applies one ordering to every selected entity. When omitted,
    each entity uses its own default ordering. ``orderings`` can override the
    ordering for individual entity types.
    """

    normalized_types = normalize_entity_types(types)
    resolved_orderings = dict(orderings or {})

    if ordering:
        for entity_type in normalized_types:
            resolved_orderings[entity_type] = ordering

    entity_searches = {
        "posts": search_posts,
        "users": search_users,
        "menu_items": search_menu_items,
    }

    results = {}

    for entity_type in normalized_types:
        search_kwargs = {
            "query": query,
            "page": page,
            "page_size": page_size,
            "ordering": resolved_orderings.get(
                entity_type,
                DEFAULT_ORDERINGS[entity_type],
            ),
        }
        results[entity_type] = entity_searches[entity_type](**search_kwargs)

    return results
