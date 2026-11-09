from django.core.paginator import EmptyPage, Page, PageNotAnInteger, Paginator

from discovery_app.models import PostDocument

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

    Entity filters are deferred to a later multi-entity search step.
    """

    documents = PostDocument.objects.all()

    if query is not None:
        query = query.strip()

        if not query:
            documents = documents.none()
        else:
            documents = documents.filter(searchable_text__icontains=query)

    if ordering not in ORDERING_OPTIONS:
        raise ValueError(f"Unsupported ordering: {ordering}")

    documents = documents.order_by(
        ORDERING_OPTIONS[ordering],
        "-id",
    )

    if page_size < 1:
        raise ValueError("page_size must be greater than 0")

    paginator = Paginator(documents, page_size)

    try:
        page_obj = paginator.page(page)
    except PageNotAnInteger:
        # Treat non-integer page values as the first page, but still return an
        # empty result rather than the first page's documents.
        page_obj = Page([], 1, paginator)
    except EmptyPage:
        # Do not clamp out-of-range pages to the last page. Return an empty
        # page that still carries the requested number and the paginator
        # metadata (count, per_page, num_pages, ...).
        page_obj = Page([], int(page), paginator)

    return page_obj
