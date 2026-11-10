from dataclasses import dataclass

from django.db import transaction
from django.utils import timezone

from indexing.menu_item_indexing import delete_menu_item, index_menu_item
from indexing.models import (
    IndexSyncState,
    MenuItemDocument,
    PostDocument,
    UserDocument,
)
from indexing.post_indexing import delete_post, index_post
from indexing.sync.clients import fetch_menu_items, fetch_posts, fetch_users
from indexing.user_indexing import delete_user, index_user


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


def _sync_entity(
    entity_type,
    fetch_records,
    model_class,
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

        with transaction.atomic():
            for record in records:
                document, created = index_record(record)
                source_ids.add(document.source_id)

                if created:
                    records_created += 1
                else:
                    records_updated += 1

            stale_source_ids = list(
                model_class.objects.exclude(
                    source_id__in=source_ids,
                ).values_list("source_id", flat=True)
            )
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
        index_record=index_user,
        delete_record=delete_user,
    )


def sync_menu_items():
    return _sync_entity(
        entity_type=IndexSyncState.ENTITY_MENU_ITEMS,
        fetch_records=fetch_menu_items,
        model_class=MenuItemDocument,
        index_record=index_menu_item,
        delete_record=delete_menu_item,
    )


def sync_posts():
    return _sync_entity(
        entity_type=IndexSyncState.ENTITY_POSTS,
        fetch_records=fetch_posts,
        model_class=PostDocument,
        index_record=index_post,
        delete_record=delete_post,
    )


def sync_all():
    # Users and menu items must be indexed before posts so post documents can
    # resolve author, restaurant, and menu-item display names.
    return [
        sync_users(),
        sync_menu_items(),
        sync_posts(),
    ]
