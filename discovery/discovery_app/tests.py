import uuid
from datetime import timedelta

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

    def create_multiple_posts(self):
        """
        Create posts with different authors, restaurants,
        menu items, and ratings.
        """

        user_1 = uuid.uuid4()
        user_2 = uuid.uuid4()

        restaurant_1 = uuid.uuid4()
        restaurant_2 = uuid.uuid4()

        menu_item_1 = uuid.uuid4()
        menu_item_2 = uuid.uuid4()

        posts = [
            {
                "id": uuid.uuid4(),
                "user_id": user_1,
                "restaurant_id": restaurant_1,
                "menu_item_id": menu_item_1,
                "caption": "Delicious chicken tajine",
                "photo_url": "https://example.com/1.jpg",
                "rating": 5,
                "created_at": timezone.now() - timedelta(days=3),
            },
            {
                "id": uuid.uuid4(),
                "user_id": user_1,
                "restaurant_id": restaurant_2,
                "menu_item_id": menu_item_2,
                "caption": "Amazing beef burger",
                "photo_url": "https://example.com/2.jpg",
                "rating": 4,
                "created_at": timezone.now() - timedelta(days=2),
            },
            {
                "id": uuid.uuid4(),
                "user_id": user_2,
                "restaurant_id": restaurant_1,
                "menu_item_id": None,
                "caption": "Average restaurant experience",
                "photo_url": "https://example.com/3.jpg",
                "rating": 3,
                "created_at": timezone.now() - timedelta(days=1),
            },
            {
                "id": uuid.uuid4(),
                "user_id": user_2,
                "restaurant_id": restaurant_2,
                "menu_item_id": menu_item_1,
                "caption": "Excellent pizza",
                "photo_url": "https://example.com/4.jpg",
                "rating": 2,
                "created_at": timezone.now(),
            },
        ]

        for post in posts:
            index_post(post)

        return {
            "user_1": user_1,
            "user_2": user_2,
            "restaurant_1": restaurant_1,
            "restaurant_2": restaurant_2,
            "menu_item_1": menu_item_1,
            "menu_item_2": menu_item_2,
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

        self.assertEqual(len(results.object_list), 0)

    def test_search_returns_matching_posts(self):
        post = self.create_fake_post()
        index_post(post)

        results = search_posts("tajine")

        self.assertEqual(len(results.object_list), 1)

    def test_search_is_case_insensitive(self):
        post = self.create_fake_post()
        index_post(post)

        results = search_posts("TAJINE")

        self.assertEqual(len(results.object_list), 1)

    def test_empty_search_returns_no_results(self):
        post = self.create_fake_post()
        index_post(post)

        results = search_posts("   ")

        self.assertEqual(len(results.object_list), 0)

    def test_filter_by_user(self):
        ids = self.create_multiple_posts()

        results = search_posts(user_id=ids["user_1"])

        self.assertEqual(len(results.object_list), 2)

        for document in results:
            self.assertEqual(document.user_id, ids["user_1"])

    def test_filter_by_restaurant(self):
        ids = self.create_multiple_posts()

        results = search_posts(restaurant_id=ids["restaurant_1"])

        self.assertEqual(len(results.object_list), 2)

        for document in results:
            self.assertEqual(
                document.restaurant_id,
                ids["restaurant_1"],
            )

    def test_filter_by_menu_item(self):
        ids = self.create_multiple_posts()

        results = search_posts(menu_item_id=ids["menu_item_1"])

        self.assertEqual(len(results.object_list), 2)

        for document in results:
            self.assertEqual(
                document.menu_item_id,
                ids["menu_item_1"],
            )

    def test_filter_by_minimum_rating(self):
        self.create_multiple_posts()

        results = search_posts(min_rating=4)

        self.assertEqual(len(results.object_list), 2)

        for document in results:
            self.assertGreaterEqual(document.rating, 4)

    def test_combine_multiple_filters(self):
        ids = self.create_multiple_posts()

        results = search_posts(
            user_id=ids["user_1"],
            restaurant_id=ids["restaurant_1"],
            min_rating=4,
        )

        self.assertEqual(len(results.object_list), 1)

        document = results.object_list[0]

        self.assertEqual(document.user_id, ids["user_1"])
        self.assertEqual(
            document.restaurant_id,
            ids["restaurant_1"],
        )
        self.assertGreaterEqual(document.rating, 4)

    def test_filter_by_menu_item_excludes_posts_without_menu_item(self):
        ids = self.create_multiple_posts()

        results = search_posts(menu_item_id=ids["menu_item_1"])

        for document in results:
            self.assertIsNotNone(document.menu_item_id)

    def test_default_ordering_is_newest_first(self):
        self.create_multiple_posts()

        results = list(search_posts().object_list)

        self.assertEqual(
            [document.caption for document in results],
            [
                "Excellent pizza",
                "Average restaurant experience",
                "Amazing beef burger",
                "Delicious chicken tajine",
            ],
        )

    def test_oldest_ordering(self):
        self.create_multiple_posts()

        results = list(search_posts(ordering="oldest").object_list)

        self.assertEqual(
            [document.caption for document in results],
            [
                "Delicious chicken tajine",
                "Amazing beef burger",
                "Average restaurant experience",
                "Excellent pizza",
            ],
        )

    def test_highest_rated_ordering(self):
        self.create_multiple_posts()

        results = list(search_posts(ordering="highest_rated").object_list)

        ratings = [document.rating for document in results]

        self.assertEqual(ratings, [5, 4, 3, 2])

    def test_lowest_rated_ordering(self):
        self.create_multiple_posts()

        results = list(search_posts(ordering="lowest_rated").object_list)

        ratings = [document.rating for document in results]

        self.assertEqual(ratings, [2, 3, 4, 5])

    def test_invalid_ordering_raises_error(self):
        with self.assertRaises(ValueError):
            search_posts(ordering="random")

    def test_pagination_returns_requested_page(self):
        self.create_multiple_posts()

        result = search_posts(page=1, page_size=2)

        self.assertEqual(result.number, 1)
        self.assertEqual(len(result.object_list), 2)
        self.assertTrue(result.has_next())

    def test_second_page_returns_remaining_posts(self):
        self.create_multiple_posts()

        result = search_posts(page=2, page_size=2)

        self.assertEqual(result.number, 2)
        self.assertEqual(len(result.object_list), 2)
        self.assertTrue(result.has_previous())
        self.assertFalse(result.has_next())

    def test_out_of_range_page_returns_empty_page(self):
        self.create_multiple_posts()

        result = search_posts(page=3, page_size=2)

        self.assertEqual(result.number, 3)
        self.assertEqual(list(result.object_list), [])
        self.assertTrue(result.has_previous())
        self.assertFalse(result.has_next())

    def test_out_of_range_page_retains_paginator_metadata(self):
        self.create_multiple_posts()

        result = search_posts(page=99, page_size=2)

        self.assertEqual(result.paginator.count, 4)
        self.assertEqual(result.paginator.num_pages, 2)
        self.assertEqual(result.paginator.per_page, 2)

    def test_out_of_range_string_page_is_normalized(self):
        self.create_multiple_posts()

        result = search_posts(page="99", page_size=2)

        self.assertEqual(result.number, 99)
        self.assertEqual(list(result.object_list), [])

    def test_non_integer_page_returns_empty_page(self):
        self.create_multiple_posts()

        result = search_posts(page="not-a-page", page_size=2)

        self.assertEqual(result.number, 1)
        self.assertEqual(list(result.object_list), [])
        self.assertEqual(result.paginator.count, 4)

    def test_non_integer_float_page_returns_empty_page(self):
        self.create_multiple_posts()

        result = search_posts(page=1.5, page_size=2)

        self.assertEqual(result.number, 1)
        self.assertEqual(list(result.object_list), [])

    def test_page_below_range_returns_empty_page(self):
        self.create_multiple_posts()

        result = search_posts(page=0, page_size=2)

        self.assertEqual(result.number, 0)
        self.assertEqual(list(result.object_list), [])
        self.assertEqual(result.paginator.count, 4)

    def test_pagination_reports_total_count(self):
        self.create_multiple_posts()

        result = search_posts(page=1, page_size=2)

        self.assertEqual(result.paginator.count, 4)
        self.assertEqual(result.paginator.num_pages, 2)

    def test_pagination_respects_filters(self):
        ids = self.create_multiple_posts()

        result = search_posts(
            restaurant_id=ids["restaurant_1"],
            page=1,
            page_size=1,
        )

        self.assertEqual(result.paginator.count, 2)
        self.assertEqual(len(result.object_list), 1)

    def test_invalid_page_size_raises_error(self):
        with self.assertRaises(ValueError):
            search_posts(page_size=0)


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
