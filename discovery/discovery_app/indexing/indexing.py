from discovery_app.models import DiscoveryDocument


def index_post(post):
    """
    Create or update a DiscoveryDocument from a source post.
    """

    searchable_text = post["caption"]

    document, created = DiscoveryDocument.objects.update_or_create(
        source_id=post["id"],
        defaults={
            "user_id": post["user_id"],
            "restaurant_id": post["restaurant_id"],
            "menu_item_id": post["menu_item_id"],
            "caption": post["caption"],
            "photo_url": post["photo_url"],
            "rating": post["rating"],
            "searchable_text": searchable_text,
            "published_at": post["created_at"],
            "is_active": True,
        },
    )

    return document, created
