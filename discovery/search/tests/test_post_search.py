import uuid
from datetime import timedelta

from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone
from indexing.models import PostDocument
from indexing.post_indexing import index_post

from search.helpers.posts import search_posts
from search.sample_data import FAKE_POSTS


def _fake_post(**overrides):
    post = {
        "id": uuid.uuid4(),
        "user_id": uuid.uuid4(),
        "restaurant_id": uuid.uuid4(),
        "menu_item_id": None,
        "caption": "Delicious chicken tajine",
        "photo_url": "https://example.com/tajine.jpg",
        "rating": 5,
        "created_at": timezone.now(),
    }
    post.update(overrides)
    return post


def _index_post(**overrides):
    post = _fake_post(**overrides)
    index_post(post)
    return post


def _create_multiple_posts():
    base = timezone.now()
    posts = [
        _fake_post(
            caption="Delicious chicken tajine",
            rating=5,
            created_at=base - timedelta(days=3),
        ),
        _fake_post(
            caption="Amazing beef burger",
            rating=4,
            created_at=base - timedelta(days=2),
        ),
        _fake_post(
            caption="Average restaurant experience",
            rating=3,
            created_at=base - timedelta(days=1),
        ),
        _fake_post(
            caption="Excellent pizza",
            rating=2,
            created_at=base,
        ),
    ]
    for post in posts:
        index_post(post)
    return posts


class PostSearchTests(TestCase):
    def test_search_returns_matching_posts(self):
        post = _index_post(caption="Delicious chicken tajine")

        results = list(search_posts("tajine").object_list)

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0].source_id, post["id"])

    def test_search_is_case_insensitive(self):
        post = _index_post(caption="Delicious chicken tajine")

        results = list(search_posts("TAJINE").object_list)

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0].source_id, post["id"])

    def test_empty_search_returns_no_results(self):
        _index_post()

        results = list(search_posts("   ").object_list)

        self.assertEqual(results, [])

    def test_default_ordering_is_newest_first(self):
        posts = _create_multiple_posts()

        results = list(search_posts().object_list)

        self.assertEqual(
            [post.source_id for post in results],
            [
                posts[3]["id"],
                posts[2]["id"],
                posts[1]["id"],
                posts[0]["id"],
            ],
        )

    def test_oldest_ordering(self):
        posts = _create_multiple_posts()

        results = list(search_posts(ordering="oldest").object_list)

        self.assertEqual(
            [post.source_id for post in results],
            [post["id"] for post in posts],
        )

    def test_highest_rated_ordering(self):
        posts = _create_multiple_posts()

        results = list(search_posts(ordering="highest_rated").object_list)

        self.assertEqual(
            [post.rating for post in results],
            [5, 4, 3, 2],
        )

    def test_lowest_rated_ordering(self):
        posts = _create_multiple_posts()

        results = list(search_posts(ordering="lowest_rated").object_list)

        self.assertEqual(
            [post.rating for post in results],
            [2, 3, 4, 5],
        )

    def test_rating_orderings_place_unrated_posts_last(self):
        rated = _index_post(caption="Rated", rating=5)
        unrated = _index_post(caption="Unrated", rating=None)

        highest = list(search_posts(ordering="highest_rated").object_list)
        lowest = list(search_posts(ordering="lowest_rated").object_list)

        self.assertEqual(
            [post.source_id for post in highest],
            [rated["id"], unrated["id"]],
        )
        self.assertEqual(
            [post.source_id for post in lowest],
            [rated["id"], unrated["id"]],
        )

    def test_invalid_ordering_raises_error(self):
        with self.assertRaises(ValueError):
            search_posts(ordering="random")

    def test_pagination_returns_requested_page(self):
        posts = _create_multiple_posts()

        result = search_posts(page=1, page_size=2)

        self.assertEqual(result.number, 1)
        self.assertEqual(len(result.object_list), 2)
        self.assertTrue(result.has_next())

    def test_second_page_returns_remaining_posts(self):
        posts = _create_multiple_posts()

        result = search_posts(page=2, page_size=2)

        self.assertEqual(result.number, 2)
        self.assertEqual(len(result.object_list), 2)
        self.assertTrue(result.has_previous())
        self.assertFalse(result.has_next())

    def test_out_of_range_page_returns_empty_page(self):
        posts = _create_multiple_posts()

        result = search_posts(page=3, page_size=2)

        self.assertEqual(result.number, 3)
        self.assertEqual(list(result.object_list), [])
        self.assertTrue(result.has_previous())
        self.assertFalse(result.has_next())

    def test_out_of_range_page_retains_paginator_metadata(self):
        posts = _create_multiple_posts()

        result = search_posts(page=99, page_size=2)

        self.assertEqual(result.paginator.count, len(posts))
        self.assertEqual(result.paginator.num_pages, 2)
        self.assertEqual(result.paginator.per_page, 2)

    def test_out_of_range_string_page_is_normalized(self):
        posts = _create_multiple_posts()

        result = search_posts(page="99", page_size=2)

        self.assertEqual(result.number, 99)
        self.assertEqual(list(result.object_list), [])

    def test_non_integer_page_returns_empty_page(self):
        posts = _create_multiple_posts()

        result = search_posts(page="not-a-page", page_size=2)

        self.assertEqual(result.number, 1)
        self.assertEqual(list(result.object_list), [])
        self.assertEqual(result.paginator.count, len(posts))

    def test_non_integer_float_page_returns_empty_page(self):
        posts = _create_multiple_posts()

        result = search_posts(page=1.5, page_size=2)

        self.assertEqual(result.number, 1)
        self.assertEqual(list(result.object_list), [])

    def test_page_below_range_returns_empty_page(self):
        posts = _create_multiple_posts()

        result = search_posts(page=0, page_size=2)

        self.assertEqual(result.number, 0)
        self.assertEqual(list(result.object_list), [])

    def test_pagination_reports_total_count(self):
        posts = _create_multiple_posts()

        result = search_posts(page=1, page_size=2)

        self.assertEqual(result.paginator.count, len(posts))
        self.assertEqual(result.paginator.num_pages, 2)

    def test_invalid_page_size_raises_error(self):
        with self.assertRaises(ValueError):
            search_posts(page_size=0)


class PostSeedingTests(TestCase):
    def test_seed_command_creates_fake_documents(self):
        call_command("seed_discovery_test")

        expected_count = len(FAKE_POSTS)
        source_ids = [post["id"] for post in FAKE_POSTS]

        actual_count = PostDocument.objects.filter(source_id__in=source_ids).count()

        self.assertEqual(actual_count, expected_count)

    def test_seed_command_is_idempotent(self):
        call_command("seed_discovery_test")
        call_command("seed_discovery_test")

        expected_count = len(FAKE_POSTS)
        source_ids = [post["id"] for post in FAKE_POSTS]

        actual_count = PostDocument.objects.filter(source_id__in=source_ids).count()

        self.assertEqual(actual_count, expected_count)
