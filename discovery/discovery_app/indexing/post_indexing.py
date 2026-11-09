from discovery_app.models import (
    MenuItemDocument,
    PostDocument,
    UserDocument,
)


def _get_user_name(source_id):
    if not source_id:
        return None

    document = (
        UserDocument.objects.only("source_id", "username")
        .filter(source_id=source_id)
        .first()
    )

    if not document:
        return None

    name = document.username.strip()
    return name or None


def _get_menu_item_name(source_id):
    if not source_id:
        return None

    document = (
        MenuItemDocument.objects.only("source_id", "name")
        .filter(source_id=source_id)
        .first()
    )

    if not document:
        return None

    name = document.name.strip()
    return name or None


def _build_searchable_text(post):
    """
    Build the search text from the caption plus referenced entity names.

    Restaurant accounts are users in the source identity namespace, so the
    restaurant name can be resolved through the user projection. A dedicated
    restaurant document can replace this lookup later.
    """

    parts = (
        post.get("caption"),
        _get_user_name(post.get("user_id")),
        _get_user_name(post.get("restaurant_id")),
        _get_menu_item_name(post.get("menu_item_id")),
    )

    return " ".join(
        part.strip()
        for part in parts
        if isinstance(part, str) and part.strip()
    )


def index_post(post):
    """
    Create or update a PostDocument from a source post.
    """

    searchable_text = _build_searchable_text(post)

    document, created = PostDocument.objects.update_or_create(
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
    Delete a PostDocument using its original Social post ID.

    Returns True if a document was deleted.
    Returns False if no matching document exists.
    """

    deleted_count, _ = PostDocument.objects.filter(source_id=source_id).delete()

    return deleted_count > 0
