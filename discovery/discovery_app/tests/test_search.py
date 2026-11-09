import uuid

from django.test import TestCase

from django.utils import timezone

from discovery_app.indexing.menu_item_indexing import index_menu_item
from discovery_app.indexing.post_indexing import index_post
from discovery_app.indexing.user_indexing import index_user
from discovery_app.models import (
    MenuItemDocument,
    PostDocument,
    UserDocument,
)
from discovery_app.search.menu_items import search_menu_items
from discovery_app.search.orchestrator import search
from discovery_app.search.posts import search_posts
from discovery_app.search.users import search_users


def _index_sample_entities():
    user = index_user(
        {
            "id": uuid.uuid4(),
            "username": "sara_atlas",
            "bio": "Food lover exploring ramen restaurants.",
            "cuisine": ["moroccan", "japanese"],
            "language": ["en"],
        }
    )[0]
    menu_item = index_menu_item(
        {
            "id": uuid.uuid4(),
            "restaurant_id": uuid.uuid4(),
            "name": "Spicy Ramen",
            "description": "A rich broth.",
            "category": "noodles",
            "price": 14.50,
            "is_active": True,
        }
    )[0]
    post = index_post(
        {
            "id": uuid.uuid4(),
            "user_id": user.source_id,
            "restaurant_id": uuid.uuid4(),
            "menu_item_id": menu_item.source_id,
            "caption": "A quiet evening with spicy ramen.",
            "photo_url": "https://example.com/ramen.jpg",
            "rating": 5,
            "created_at": timezone.now(),
        }
    )[0]

    return {
        "user": user,
        "menu_item": menu_item,
        "post": post,
    }


class PostSearchTests(TestCase):
    def test_search_menu_items_returns_matching_items(self):
        entities = _index_sample_entities()

        results = list(search_menu_items("ramen").object_list)

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0].source_id, entities["menu_item"].source_id)

    def test_search_menu_items_is_case_insensitive(self):
        entities = _index_sample_entities()

        results = list(search_menu_items("SPICY").object_list)

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0].source_id, entities["menu_item"].source_id)

    def test_search_menu_items_empty_query_returns_no_results(self):
        _index_sample_entities()

        results = list(search_menu_items("   ").object_list)

        self.assertEqual(results, [])

    def test_search_users_returns_matching_users(self):
        entities = _index_sample_entities()

        results = list(search_users("atlas").object_list)

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0].source_id, entities["user"].source_id)

    def test_search_users_is_case_insensitive(self):
        entities = _index_sample_entities()

        results = list(search_users("SARA").object_list)

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0].source_id, entities["user"].source_id)

    def test_search_users_empty_query_returns_no_results(self):
        _index_sample_entities()

        results = list(search_users("   ").object_list)

        self.assertEqual(results, [])

    def test_search_returns_all_entity_types(self):
        entities = _index_sample_entities()

        results = search("ramen")

        self.assertTrue(entities)

        self.assertIn("posts", results)
        self.assertIn("users", results)
        self.assertIn("menu_items", results)

        self.assertEqual(
            {result.source_id for result in results["posts"].object_list},
            {entities["post"].source_id},
        )
        self.assertEqual(
            {
                result.source_id
                for result in results["users"].object_list
            },
            {entities["user"].source_id},
        )
        self.assertEqual(
            {
                result.source_id
                for result in results["menu_items"].object_list
            },
            {entities["menu_item"].source_id},
        )

    def test_search_supports_single_type(self):
        entities = _index_sample_entities()

        results = search("ramen", types=("users",))

        self.assertEqual(list(results.keys()), ["users"])
        self.assertEqual(
            results["users"].object_list[0].source_id,
            entities["user"].source_id,
        )

    def test_search_rejects_unsupported_type(self):
        _index_sample_entities()

        with self.assertRaises(ValueError):
            search("ramen", types=("restaurant",))
