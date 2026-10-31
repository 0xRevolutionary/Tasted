import uuid

from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone

from discovery_app.indexing.indexing import delete_post, index_post
from discovery_app.models import DiscoveryDocument
from discovery_app.sample_data import FAKE_POSTS
from discovery_app.search.search import search_posts


class DiscoveryIndexingTests(TestCase):
    def create_fake_post(self):
        """
        Return a small fake Social post for testing.
        """

        return {
            "id": uuid.uuid4(),
            "user_id": uuid.uuid4(),
            "restaurant_id": uuid.uuid4(),
            "menu_item_id": None,
            "caption": "Delicious chicken tajine",
            "photo_url": "https://example.com/tajine.jpg",
            "rating": 5,
            "created_at": timezone.now(),
        }

    def test_index_post_creates_document(self):
        post = self.create_fake_post()

        document, created = index_post(post)

        self.assertTrue(created)
        self.assertEqual(DiscoveryDocument.objects.count(), 1)
        self.assertEqual(document.source_id, post["id"])
        self.assertEqual(document.caption, post["caption"])

    def test_index_post_updates_existing_document(self):
        post = self.create_fake_post()

        first_document, first_created = index_post(post)

        post["caption"] = "Updated chicken tajine caption"

        second_document, second_created = index_post(post)

        self.assertTrue(first_created)
        self.assertFalse(second_created)

        self.assertEqual(first_document.id, second_document.id)
        self.assertEqual(DiscoveryDocument.objects.count(), 1)

        self.assertEqual(
            second_document.caption,
            "Updated chicken tajine caption",
        )

    def test_delete_post_removes_document(self):
        post = self.create_fake_post()
        document, created = index_post(post)

        result = delete_post(post["id"])

        self.assertTrue(result)
        self.assertFalse(
            DiscoveryDocument.objects.filter(source_id=post["id"]).exists()
        )

    def test_delete_unknown_post(self):
        result = delete_post(uuid.uuid4())

        self.assertFalse(result)

    def test_deleted_post_no_longer_appears_in_search(self):
        post = self.create_fake_post()
        index_post(post)

        delete_post(post["id"])

        results = search_posts("tajine")

        self.assertEqual(results.count(), 0)

    def test_search_returns_matching_posts(self):
        post = self.create_fake_post()
        index_post(post)

        results = search_posts("tajine")

        self.assertEqual(results.count(), 1)

    def test_search_is_case_insensitive(self):
        post = self.create_fake_post()
        index_post(post)

        results = search_posts("TAJINE")

        self.assertEqual(results.count(), 1)

    def test_empty_search_returns_no_results(self):
        post = self.create_fake_post()
        index_post(post)

        results = search_posts("   ")

        self.assertEqual(results.count(), 0)


class DiscoverySeedingTests(TestCase):
    def test_seed_command_creates_fake_documents(self):
        call_command("seed_discovery_test")

        expected_count = len(FAKE_POSTS)
        source_ids = [post["id"] for post in FAKE_POSTS]

        actual_count = DiscoveryDocument.objects.filter(
            source_id__in=source_ids
        ).count()

        self.assertEqual(actual_count, expected_count)

    def test_seed_command_is_idempotent(self):
        call_command("seed_discovery_test")
        call_command("seed_discovery_test")

        expected_count = len(FAKE_POSTS)
        source_ids = [post["id"] for post in FAKE_POSTS]

        actual_count = DiscoveryDocument.objects.filter(
            source_id__in=source_ids
        ).count()

        self.assertEqual(actual_count, expected_count)
