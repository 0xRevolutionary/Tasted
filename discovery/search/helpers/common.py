from django.core.paginator import (
    EmptyPage,
    Page,
    PageNotAnInteger,
    Paginator,
)

SUPPORTED_TYPES = ("posts", "users", "menu_items")


def normalize_page_size(page_size):
    if page_size is None or isinstance(page_size, bool):
        raise ValueError("page_size must be greater than 0")

    if isinstance(page_size, str):
        try:
            page_size = int(page_size)
        except ValueError:
            raise ValueError("page_size must be greater than 0")

    if page_size < 1:
        raise ValueError("page_size must be greater than 0")

    return page_size


def normalize_query(query):
    if query is None:
        return None

    if not isinstance(query, str):
        raise ValueError("query must be a string.")

    return query.strip()


def normalize_entity_types(types):
    if types is None:
        return SUPPORTED_TYPES

    if isinstance(types, str):
        normalized = types.strip().lower()

        if normalized in SUPPORTED_TYPES:
            return (normalized,)

        raise ValueError(f"Unsupported entity type: {normalized}")

    if not isinstance(types, (tuple, list)):
        raise ValueError("types must be a tuple, list, or None.")

    normalized_types = tuple(
        entity_type.strip().lower() for entity_type in types
    )

    unsupported = [
        entity_type
        for entity_type in normalized_types
        if entity_type not in SUPPORTED_TYPES
    ]

    if unsupported:
        raise ValueError(f"Unsupported entity types: {unsupported}")

    return normalized_types


def _apply_text_filter(documents, query):
    if query is None:
        return documents

    query = query.strip()

    if not query:
        return documents.none()

    return documents.filter(searchable_text__icontains=query)


def build_page(documents, page, page_size):
    page_size = normalize_page_size(page_size)
    paginator = Paginator(documents, page_size)

    try:
        page_obj = paginator.page(page)
    except PageNotAnInteger:
        page_obj = Page([], 1, paginator)
    except EmptyPage:
        page_obj = Page([], int(page), paginator)

    return page_obj
