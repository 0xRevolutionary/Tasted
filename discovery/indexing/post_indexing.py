from indexing.models import (
    MenuItemDocument,
    PostDocument,
    UserDocument,
)


def _get_user_details(source_id):
    if not source_id:
        return None, None

    document = (
        UserDocument.objects.only("source_id", "username", "avatar_url")
        .filter(source_id=source_id)
        .first()
    )

    if not document:
        return None, None

    name = document.username.strip()
    avatar_url = document.avatar_url.strip()

    return name or None, avatar_url or None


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


def _get_post_names(post):
    """
    Resolve the display names referenced by a post.

    Author and menu-item names come from their existing Discovery projections.
    Restaurant names have their own ID namespace in the restaurant service, so
    the post sync annotates each source post with a ``restaurant_name`` from the
    restaurant snapshot before it reaches this function.
    """

    author_name, author_avatar_url = _get_user_details(
        post.get("user_id")
    )
    restaurant_name = post.get("restaurant_name")
    restaurant_name = restaurant_name.strip() if isinstance(restaurant_name, str) else ""

    return {
        "author_name": author_name,
        "author_avatar_url": author_avatar_url,
        "restaurant_name": restaurant_name or None,
        "menu_item_name": _get_menu_item_name(post.get("menu_item_id")),
    }


def _build_searchable_text(post, names):
    """
    Build the search text from the caption plus referenced entity names.
    """

    parts = (
        post.get("caption"),
        names["author_name"],
        names["restaurant_name"],
        names["menu_item_name"],
    )

    return " ".join(
        part.strip() for part in parts if isinstance(part, str) and part.strip()
    )


def build_post_defaults(post):
    """
    Build the PostDocument field values represented by a source post.
    """

    names = _get_post_names(post)

    return {
        "user_id": post["user_id"],
        "restaurant_id": post["restaurant_id"],
        "menu_item_id": post["menu_item_id"],
        "caption": post["caption"],
        "photo_url": post["photo_url"],
        "rating": post.get("rating"),
        "author_name": names["author_name"] or "",
        "author_avatar_url": names["author_avatar_url"] or "",
        "restaurant_name": names["restaurant_name"] or "",
        "menu_item_name": names["menu_item_name"] or "",
        "searchable_text": _build_searchable_text(post, names),
        "published_at": post["created_at"],
    }


def index_post(post):
    """
    Create or update a PostDocument from a source post.
    """

    document, created = PostDocument.objects.update_or_create(
        source_id=post["id"],
        defaults=build_post_defaults(post),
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
