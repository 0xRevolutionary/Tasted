import uuid
from unittest.mock import patch

from django.test import TestCase
from django.utils import timezone

from indexing.menu_item_indexing import index_menu_item
from indexing.models import (
    IndexSyncState,
    MenuItemDocument,
    PostDocument,
    UserDocument,
)
from indexing.post_indexing import index_post
from indexing.sync.service import (
    SyncResult,
    sync_all,
    sync_menu_items,
    sync_posts,
    sync_users,
)
from indexing.user_indexing import index_user


class FullSnapshotSyncTests(TestCase):
    @patch("indexing.sync.service.fetch_users")
    def test_sync_users_creates_updates_and_deletes(self, fetch_users):
        updated_id = uuid.uuid4()
        stale_id = uuid.uuid4()
        created_id = uuid.uuid4()

        index_user(
            {
                "id": updated_id,
                "username": "old_name",
                "bio": "",
                "cuisine": [],
                "language": [],
            }
        )
        index_user(
            {
                "id": stale_id,
                "username": "stale_name",
                "bio": "",
                "cuisine": [],
                "language": [],
            }
        )
        fetch_users.return_value = [
            {
                "id": updated_id,
                "username": "new_name",
                "bio": "Updated profile.",
                "avatar_url": "https://example.com/avatar.jpg",
                "follower_count": 4,
                "role": "food_lover",
                "cuisine": ["moroccan"],
                "language": ["en"],
                "price_range": [1, 2],
            },
            {
                "id": created_id,
                "username": "new_user",
                "bio": "",
                "cuisine": [],
                "language": [],
            },
        ]

        result = sync_users()

        self.assertEqual(result.records_seen, 2)
        self.assertEqual(result.records_created, 1)
        self.assertEqual(result.records_updated, 1)
        self.assertEqual(result.records_deleted, 1)
        self.assertEqual(UserDocument.objects.count(), 2)
        self.assertFalse(
            UserDocument.objects.filter(source_id=stale_id).exists()
        )
        self.assertTrue(
            UserDocument.objects.filter(source_id=created_id).exists()
        )
        self.assertEqual(
            UserDocument.objects.get(source_id=updated_id).username,
            "new_name",
        )

        state = IndexSyncState.objects.get(
            entity_type=IndexSyncState.ENTITY_USERS
        )
        self.assertEqual(state.last_status, IndexSyncState.STATUS_SUCCESS)
        self.assertEqual(state.records_seen, 2)
        self.assertIsNotNone(state.last_successful_at)

    @patch("indexing.sync.service.fetch_menu_items")
    def test_sync_menu_items_creates_updates_and_deletes(
        self,
        fetch_menu_items,
    ):
        updated_id = uuid.uuid4()
        stale_id = uuid.uuid4()
        created_id = uuid.uuid4()

        index_menu_item(
            {
                "id": updated_id,
                "restaurant_id": uuid.uuid4(),
                "name": "Old ramen",
                "description": "",
                "category": "noodles",
                "price": 10,
                "available": True,
            }
        )
        index_menu_item(
            {
                "id": stale_id,
                "restaurant_id": uuid.uuid4(),
                "name": "Stale item",
                "description": "",
                "category": "other",
                "price": 8,
                "available": True,
            }
        )
        fetch_menu_items.return_value = [
            {
                "id": updated_id,
                "restaurant_id": uuid.uuid4(),
                "name": "New ramen",
                "description": "Updated item.",
                "category": "noodles",
                "photo_url": "https://example.com/ramen.jpg",
                "price": 12,
                "available": False,
            },
            {
                "id": created_id,
                "restaurant_id": uuid.uuid4(),
                "name": "New item",
                "description": "",
                "category": "other",
                "price": 9,
                "available": True,
            },
        ]

        result = sync_menu_items()

        self.assertEqual(result.records_created, 1)
        self.assertEqual(result.records_updated, 1)
        self.assertEqual(result.records_deleted, 1)
        self.assertEqual(MenuItemDocument.objects.count(), 2)
        self.assertFalse(
            MenuItemDocument.objects.filter(source_id=stale_id).exists()
        )
        updated = MenuItemDocument.objects.get(source_id=updated_id)
        self.assertEqual(updated.name, "New ramen")
        self.assertFalse(updated.is_active)

    @patch("indexing.sync.service.fetch_posts")
    def test_sync_posts_creates_updates_and_deletes(self, fetch_posts):
        author = index_user(
            {
                "id": uuid.uuid4(),
                "username": "search_author",
                "bio": "",
                "avatar_url": "https://example.com/author.jpg",
                "cuisine": [],
                "language": [],
            }
        )[0]
        menu_item = index_menu_item(
            {
                "id": uuid.uuid4(),
                "restaurant_id": uuid.uuid4(),
                "name": "Ramen",
                "description": "",
                "category": "noodles",
                "price": 12,
                "available": True,
            }
        )[0]
        updated_id = uuid.uuid4()
        stale_id = uuid.uuid4()
        created_id = uuid.uuid4()

        index_post(
            {
                "id": updated_id,
                "user_id": author.source_id,
                "restaurant_id": uuid.uuid4(),
                "menu_item_id": menu_item.source_id,
                "caption": "Old caption",
                "photo_url": "https://example.com/old.jpg",
                "rating": 3,
                "created_at": timezone.now(),
            }
        )
        index_post(
            {
                "id": stale_id,
                "user_id": author.source_id,
                "restaurant_id": uuid.uuid4(),
                "menu_item_id": None,
                "caption": "Stale caption",
                "photo_url": "https://example.com/stale.jpg",
                "rating": 4,
                "created_at": timezone.now(),
            }
        )
        fetch_posts.return_value = [
            {
                "id": updated_id,
                "user_id": author.source_id,
                "restaurant_id": uuid.uuid4(),
                "menu_item_id": menu_item.source_id,
                "caption": "Updated caption",
                "photo_url": "https://example.com/new.jpg",
                "rating": 5,
                "created_at": timezone.now(),
            },
            {
                "id": created_id,
                "user_id": author.source_id,
                "restaurant_id": uuid.uuid4(),
                "menu_item_id": menu_item.source_id,
                "caption": "New caption",
                "photo_url": "https://example.com/created.jpg",
                "rating": 4,
                "created_at": timezone.now(),
            },
        ]

        result = sync_posts()

        self.assertEqual(result.records_created, 1)
        self.assertEqual(result.records_updated, 1)
        self.assertEqual(result.records_deleted, 1)
        self.assertEqual(PostDocument.objects.count(), 2)
        self.assertFalse(
            PostDocument.objects.filter(source_id=stale_id).exists()
        )
        updated = PostDocument.objects.get(source_id=updated_id)
        self.assertEqual(updated.caption, "Updated caption")
        self.assertEqual(updated.author_name, author.username)
        self.assertEqual(
            updated.author_avatar_url,
            "https://example.com/author.jpg",
        )
        self.assertEqual(updated.menu_item_name, menu_item.name)

    @patch("indexing.sync.service.fetch_posts")
    def test_sync_posts_accepts_unrated_posts(self, fetch_posts):
        post_id = uuid.uuid4()
        fetch_posts.return_value = [
            {
                "id": post_id,
                "user_id": uuid.uuid4(),
                "restaurant_id": uuid.uuid4(),
                "menu_item_id": None,
                "caption": "A restaurant update without a rating.",
                "photo_url": "https://example.com/post.jpg",
                "rating": None,
                "created_at": timezone.now(),
            }
        ]

        result = sync_posts()

        self.assertEqual(result.records_created, 1)
        self.assertEqual(result.records_updated, 0)
        self.assertIsNone(
            PostDocument.objects.get(source_id=post_id).rating,
        )

    @patch("indexing.sync.service.fetch_menu_items")
    def test_sync_menu_items_accepts_incomplete_items(
        self,
        fetch_menu_items,
    ):
        menu_item_id = uuid.uuid4()
        fetch_menu_items.return_value = [
            {
                "id": menu_item_id,
                "restaurant_id": None,
                "name": None,
                "description": None,
                "category": None,
                "photo_url": None,
                "price": None,
                "available": None,
            }
        ]

        result = sync_menu_items()

        self.assertEqual(result.records_created, 1)
        self.assertEqual(result.records_updated, 0)
        document = MenuItemDocument.objects.get(source_id=menu_item_id)
        self.assertIsNone(document.restaurant_id)
        self.assertIsNone(document.price)
        self.assertEqual(document.name, "")
        self.assertTrue(document.is_active)

    @patch("indexing.sync.service.fetch_users")
    def test_repeated_sync_does_not_rewrite_unchanged_records(self, fetch_users):
        user_id = uuid.uuid4()
        fetch_users.return_value = [
            {
                "id": user_id,
                "username": "stable_user",
                "bio": "unchanged",
                "avatar_url": "https://example.com/avatar.jpg",
                "follower_count": 3,
                "role": "food_lover",
                "cuisine": ["moroccan"],
                "language": ["en"],
                "price_range": [1, 2],
            }
        ]

        first = sync_users()
        updated_at = UserDocument.objects.get(source_id=user_id).updated_at
        second = sync_users()

        self.assertEqual(first.records_created, 1)
        self.assertEqual(first.records_updated, 0)
        self.assertEqual(second.records_created, 0)
        self.assertEqual(second.records_updated, 0)
        self.assertEqual(second.records_deleted, 0)
        self.assertEqual(second.records_seen, 1)
        self.assertEqual(
            UserDocument.objects.get(source_id=user_id).updated_at,
            updated_at,
        )

    @patch("indexing.sync.service.fetch_posts")
    @patch("indexing.sync.service.fetch_users")
    def test_sync_posts_refreshes_names_after_user_change(
        self,
        fetch_users,
        fetch_posts,
    ):
        user_id = uuid.uuid4()
        post_id = uuid.uuid4()

        index_user(
            {
                "id": user_id,
                "username": "old_author",
                "bio": "",
                "cuisine": [],
                "language": [],
            }
        )
        index_post(
            {
                "id": post_id,
                "user_id": user_id,
                "restaurant_id": uuid.uuid4(),
                "menu_item_id": None,
                "caption": "Nice meal",
                "photo_url": "https://example.com/post.jpg",
                "rating": 5,
                "created_at": timezone.now(),
            }
        )

        fetch_users.return_value = [
            {
                "id": user_id,
                "username": "new_author",
                "bio": "",
                "avatar_url": "https://example.com/new-avatar.jpg",
                "cuisine": [],
                "language": [],
            }
        ]
        fetch_posts.return_value = [
            {
                "id": post_id,
                "user_id": user_id,
                "restaurant_id": PostDocument.objects.get(
                    source_id=post_id
                ).restaurant_id,
                "menu_item_id": None,
                "caption": "Nice meal",
                "photo_url": "https://example.com/post.jpg",
                "rating": 5,
                "created_at": timezone.now(),
            }
        ]

        sync_users()
        result = sync_posts()

        self.assertEqual(result.records_updated, 1)
        post = PostDocument.objects.get(source_id=post_id)
        self.assertEqual(post.author_name, "new_author")
        self.assertEqual(
            post.author_avatar_url,
            "https://example.com/new-avatar.jpg",
        )
        self.assertIn("new_author", post.searchable_text)

    @patch("indexing.sync.service.fetch_users")
    def test_sync_matches_string_source_ids_to_uuid_documents(
        self,
        fetch_users,
    ):
        user_id = uuid.uuid4()

        index_user(
            {
                "id": user_id,
                "username": "before",
                "bio": "",
                "cuisine": [],
                "language": [],
            }
        )
        fetch_users.return_value = [
            {
                "id": str(user_id),
                "username": "after",
                "bio": "",
                "cuisine": [],
                "language": [],
            }
        ]

        result = sync_users()

        self.assertEqual(result.records_created, 0)
        self.assertEqual(result.records_updated, 1)
        self.assertEqual(result.records_deleted, 0)
        self.assertEqual(UserDocument.objects.count(), 1)
        self.assertEqual(
            UserDocument.objects.get(source_id=user_id).username,
            "after",
        )

    @patch("indexing.sync.service.fetch_users")
    def test_failed_sync_is_recorded(self, fetch_users):
        fetch_users.side_effect = RuntimeError("source unavailable")

        with self.assertRaises(RuntimeError):
            sync_users()

        state = IndexSyncState.objects.get(
            entity_type=IndexSyncState.ENTITY_USERS
        )
        self.assertEqual(state.last_status, IndexSyncState.STATUS_FAILED)
        self.assertIn("source unavailable", state.last_error)

    @patch("indexing.sync.service.sync_posts")
    @patch("indexing.sync.service.sync_menu_items")
    @patch("indexing.sync.service.sync_users")
    def test_sync_all_runs_users_menu_items_then_posts(
        self,
        sync_users_mock,
        sync_menu_items_mock,
        sync_posts_mock,
    ):
        sync_users_mock.return_value = SyncResult("users", 0, 0, 0, 0)
        sync_menu_items_mock.return_value = SyncResult(
            "menu_items", 0, 0, 0, 0
        )
        sync_posts_mock.return_value = SyncResult("posts", 0, 0, 0, 0)

        results = sync_all()

        self.assertEqual(
            [result.entity_type for result in results],
            ["users", "menu_items", "posts"],
        )
        sync_users_mock.assert_called_once_with()
        sync_menu_items_mock.assert_called_once_with()
        sync_posts_mock.assert_called_once_with()
