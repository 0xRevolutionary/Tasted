from indexing.models import MenuItemDocument


def get_menu_item_source_id(menu_item):
    source_id = menu_item.get("source_id")
    if source_id is None:
        source_id = menu_item.get("id")

    if source_id is None:
        raise ValueError("Menu item data must include 'source_id' or 'id'.")

    return source_id


def _get_menu_item_defaults(menu_item):
    available = menu_item.get("available")

    if available is None:
        available = menu_item.get("is_active")

    if available is None:
        available = True

    return {
        "restaurant_id": menu_item.get("restaurant_id"),
        "name": menu_item.get("name") or "",
        "description": menu_item.get("description") or "",
        "category": menu_item.get("category") or "",
        "photo_url": menu_item.get("photo_url") or "",
        "price": menu_item.get("price") or None,
        "is_active": bool(available),
    }


def _get_searchable_text(menu_item):
    fields = (
        menu_item.get("name"),
        menu_item.get("description"),
        menu_item.get("category"),
    )
    return " ".join(
        field.strip() for field in fields if isinstance(field, str) and field.strip()
    )


def build_menu_item_defaults(menu_item):
    """
    Build the MenuItemDocument field values represented by a source item.
    """

    defaults = _get_menu_item_defaults(menu_item)
    defaults["searchable_text"] = _get_searchable_text(menu_item)
    return defaults


def index_menu_item(menu_item):
    """
    Create or update a MenuItemDocument from a source menu item.
    """

    source_id = get_menu_item_source_id(menu_item)

    return MenuItemDocument.objects.update_or_create(
        source_id=source_id,
        defaults=build_menu_item_defaults(menu_item),
    )


def delete_menu_item(source_id):
    """
    Delete a MenuItemDocument using the original menu item ID.
    """

    deleted_count, _ = MenuItemDocument.objects.filter(source_id=source_id).delete()
    return deleted_count > 0
