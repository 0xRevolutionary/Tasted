from django.db.models import Q

from discovery_app.models import DiscoveryDocument


def search_posts(query):
    """
    Search active post documents by caption or searchable text.
    """

    query = query.strip()

    if not query:
        return DiscoveryDocument.objects.none()

    return DiscoveryDocument.objects.filter(
        Q(caption__icontains=query) | Q(searchable_text__icontains=query)
    ).order_by("-published_at")
