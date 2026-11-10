from indexing.models import UserDocument


def _get_user_source_id(user):
    source_id = user.get("source_id")

    if source_id is None:
        source_id = user.get("id")

    if source_id is None:
        raise ValueError("User data must include 'source_id' or 'id'.")

    return source_id


def _get_user_defaults(user):
    return {
        "username": user.get("username", ""),
        "bio": user.get("bio", ""),
        "avatar_url": user.get("avatar_url", ""),
        "follower_count": user.get("follower_count", 0),
        "role": user.get("role", ""),
        "cuisine_preferences": user.get("cuisine", []),
        "language_preferences": user.get("language", []),
        "price_range_preferences": user.get("price_range", []),
    }


def _get_searchable_text(user):
    fields = (
        user.get("username"),
        user.get("bio"),
        *(user.get("cuisine") or []),
        *(user.get("language") or []),
    )

    return " ".join(
        field.strip() for field in fields if isinstance(field, str) and field.strip()
    )


def index_user(user):
    """
    Create or update a UserDocument from a source user profile.
    """

    source_id = _get_user_source_id(user)
    defaults = _get_user_defaults(user)
    defaults["searchable_text"] = _get_searchable_text(user)

    return UserDocument.objects.update_or_create(
        source_id=source_id,
        defaults=defaults,
    )


def delete_user(source_id):
    """
    Delete a UserDocument using the original user ID.
    """

    deleted_count, _ = UserDocument.objects.filter(source_id=source_id).delete()
    return deleted_count > 0
