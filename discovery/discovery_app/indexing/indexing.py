from discovery_app.models import DiscoveryDocument


def index_post(post):
    """
    Create or update a DiscoveryDocument from a source post.
    """

    searchable_text = post[
        "caption"
    ]  # toDo enrich the searchable_text to include more info besides the post caption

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
        },
    )

    return document, created


def delete_post(source_id):
    """
    Delete a DiscoveryDocument using its original Social post ID.

    Returns True if a document was deleted.
    Returns False if no matching document exists.
    """

    deleted_count, _ = DiscoveryDocument.objects.filter(source_id=source_id).delete()

    return deleted_count > 0
