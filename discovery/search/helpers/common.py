from django.core.paginator import (
    EmptyPage,
    Page,
    PageNotAnInteger,
    Paginator,
)

SUPPORTED_TYPES = ("posts", "users", "menu_items")

# Upper bound for a single entity section. Without it, a client could request
# an arbitrarily large result set, forcing the service to sort, materialize,
# serialize, and ship it all in one response (for every section when
# ``type=all``). The bound keeps a single search request predictable.
MAX_PAGE_SIZE = 100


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

    if page_size > MAX_PAGE_SIZE:
        raise ValueError(f"page_size must be at most {MAX_PAGE_SIZE}")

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

        if normalized in {"", "all"}:
            return SUPPORTED_TYPES

        raw_types = normalized.split(",")
    elif isinstance(types, (tuple, list)):
        raw_types = types
    else:
        raise ValueError("types must be a string, tuple, list, or None.")

    normalized_types = []
    unsupported = []

    for entity_type in raw_types:
        if not isinstance(entity_type, str):
            raise ValueError("entity types must be strings.")

        normalized = entity_type.strip().lower()

        if not normalized:
            continue

        if normalized not in SUPPORTED_TYPES:
            unsupported.append(normalized)
            continue

        if normalized not in normalized_types:
            normalized_types.append(normalized)

    if unsupported:
        raise ValueError(f"Unsupported entity types: {unsupported}")

    if not normalized_types:
        raise ValueError("At least one supported entity type is required.")

    return tuple(normalized_types)


def normalize_page_number(page):
    if page is None:
        return 1

    try:
        normalized = int(page)
    except (TypeError, ValueError) as error:
        raise ValueError("page must be a positive integer.") from error

    if normalized < 1:
        raise ValueError("page must be a positive integer.")

    return normalized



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
