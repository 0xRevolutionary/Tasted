from dataclasses import dataclass

from django.db import transaction
from django.utils import timezone

from indexing.menu_item_indexing import (
    build_menu_item_defaults,
    delete_menu_item,
    get_menu_item_source_id,
    index_menu_item,
)
from indexing.models import (
    IndexSyncState,
    MenuItemDocument,
    PostDocument,
    UserDocument,
)
from indexing.post_indexing import build_post_defaults, delete_post, index_post
from indexing.sync.clients import (
    fetch_menu_items,
    fetch_posts,
    fetch_restaurant_names,
    fetch_users,
)
from indexing.user_indexing import (
    build_user_defaults,
    delete_user,
    get_user_source_id,
    index_user,
)


@dataclass(frozen=True)
class SyncResult:
    entity_type: str
    records_seen: int
    records_created: int
    records_updated: int
    records_deleted: int


def _get_state(entity_type):
    state, _ = IndexSyncState.objects.get_or_create(
        entity_type=entity_type,
    )
    return state


def _comparable_field_names(model_class):
    """
    Return the local fields that can be compared against a source record.
    """

    excluded_names = {"id", "source_id"}

    return [
        field.name
        for field in model_class._meta.concrete_fields
        if field.name not in excluded_names
        and not getattr(field, "auto_now", False)
        and not getattr(field, "auto_now_add", False)
    ]


def _load_existing_documents(model_class):
    field_names = _comparable_field_names(model_class)

    return {
        document["source_id"]: document
        for document in model_class.objects.values("source_id", *field_names)
    }


def _has_changed(model_class, document, defaults):
    """
    Compare a source record with the stored document field by field.
    """

    for field_name, value in defaults.items():
        field = model_class._meta.get_field(field_name)

        if field.to_python(value) != document[field_name]:
            return True

    return False


def _sync_entity(
    entity_type,
    fetch_records,
    model_class,
    get_source_id,
    build_defaults,
    index_record,
    delete_record,
):
    state = _get_state(entity_type)
    state.last_started_at = timezone.now()
    state.last_status = IndexSyncState.STATUS_RUNNING
    state.last_error = ""
    state.save(
        update_fields=[
            "last_started_at",
            "last_status",
            "last_error",
            "updated_at",
        ]
    )

    try:
        records = fetch_records()
        source_ids = set()
        records_created = 0
        records_updated = 0
        source_id_field = model_class._meta.get_field("source_id")

        with transaction.atomic():
            existing_documents = _load_existing_documents(model_class)

            for record in records:
                source_id = source_id_field.to_python(get_source_id(record))
                source_ids.add(source_id)
                existing = existing_documents.get(source_id)

                if existing is None:
                    index_record(record)
                    records_created += 1
                elif _has_changed(
                    model_class,
                    existing,
                    build_defaults(record),
                ):
                    index_record(record)
                    records_updated += 1

            stale_source_ids = [
                source_id
                for source_id in existing_documents
                if source_id not in source_ids
            ]
            records_deleted = 0

            for source_id in stale_source_ids:
                if delete_record(source_id):
                    records_deleted += 1

        finished_at = timezone.now()
        state.last_finished_at = finished_at
        state.last_successful_at = finished_at
        state.last_status = IndexSyncState.STATUS_SUCCESS
        state.records_seen = len(records)
        state.records_created = records_created
        state.records_updated = records_updated
        state.records_deleted = records_deleted
        state.save(
            update_fields=[
                "last_finished_at",
                "last_successful_at",
                "last_status",
                "records_seen",
                "records_created",
                "records_updated",
                "records_deleted",
                "updated_at",
            ]
        )

        return SyncResult(
            entity_type=entity_type,
            records_seen=len(records),
            records_created=records_created,
            records_updated=records_updated,
            records_deleted=records_deleted,
        )
    except Exception as error:
        state.last_finished_at = timezone.now()
        state.last_status = IndexSyncState.STATUS_FAILED
        state.last_error = str(error)
        state.save(
            update_fields=[
                "last_finished_at",
                "last_status",
                "last_error",
                "updated_at",
            ]
        )
        raise


def sync_users():
    return _sync_entity(
        entity_type=IndexSyncState.ENTITY_USERS,
        fetch_records=fetch_users,
        model_class=UserDocument,
        get_source_id=get_user_source_id,
        build_defaults=build_user_defaults,
        index_record=index_user,
        delete_record=delete_user,
    )


def sync_menu_items():
    return _sync_entity(
        entity_type=IndexSyncState.ENTITY_MENU_ITEMS,
        fetch_records=fetch_menu_items,
        model_class=MenuItemDocument,
        get_source_id=get_menu_item_source_id,
        build_defaults=build_menu_item_defaults,
        index_record=index_menu_item,
        delete_record=delete_menu_item,
    )


def _fetch_posts_with_restaurant_names():
    """
    Annotate the post snapshot with restaurant names from the restaurant
    service.

    The restaurant lookup happens before posts are fetched so a restaurant
    service failure aborts the sync without rewriting existing post documents
    with empty names.
    """

    restaurant_names = fetch_restaurant_names()

    posts = fetch_posts()

    for post in posts:
        post["restaurant_name"] = restaurant_names.get(
            str(post.get("restaurant_id")),
            "",
        )

    return posts


def sync_posts():
    return _sync_entity(
        entity_type=IndexSyncState.ENTITY_POSTS,
        fetch_records=_fetch_posts_with_restaurant_names,
        model_class=PostDocument,
        get_source_id=lambda post: post["id"],
        build_defaults=build_post_defaults,
        index_record=index_post,
        delete_record=delete_post,
    )


def sync_all():
    # Users and menu items must be indexed before posts so post documents can
    # resolve author and menu-item display names. Post sync loads restaurant
    # names directly from the restaurant service.
    return [
        sync_users(),
        sync_menu_items(),
        sync_posts(),
    ]
