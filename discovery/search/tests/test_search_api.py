import uuid

from django.test import TestCase
from django.utils import timezone

from indexing.menu_item_indexing import index_menu_item
from indexing.post_indexing import index_post
from indexing.user_indexing import index_user


def _index_search_data():
    user = index_user(
        {
            "id": uuid.uuid4(),
            "username": "sara_atlas",
            "bio": "Food lover exploring ramen restaurants.",
            "avatar_url": "https://example.com/sara.jpg",
            "follower_count": 15,
            "role": "food_lover",
            "cuisine": ["moroccan", "japanese"],
            "language": ["en"],
            "price_range": [1, 2],
        }
    )[0]
    menu_item = index_menu_item(
        {
            "id": uuid.uuid4(),
            "restaurant_id": uuid.uuid4(),
            "name": "Spicy Ramen",
            "description": "A rich broth.",
            "category": "noodles",
            "photo_url": "https://example.com/spicy-ramen.jpg",
            "price": 14.50,
            "available": True,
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


class SearchEndpointTests(TestCase):
    def test_search_endpoint_returns_grouped_results(self):
        entities = _index_search_data()

        response = self.client.get(
            "/api/search/",
            {"q": "ramen", "type": "all"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()

        self.assertEqual(payload["query"], "ramen")
        self.assertEqual(
            set(payload["types"]),
            {"posts", "users", "menu_items"},
        )
        self.assertEqual(
            set(payload["results"]),
            {"posts", "users", "menu_items"},
        )

        for section in payload["results"].values():
            self.assertIn("items", section)
            self.assertIn("pagination", section)
            self.assertIn("total_items", section["pagination"])

        self.assertEqual(
            payload["results"]["posts"]["items"][0]["id"],
            str(entities["post"].source_id),
        )
        self.assertEqual(
            payload["results"]["posts"]["items"][0]["author_avatar_url"],
            "https://example.com/sara.jpg",
        )
        self.assertEqual(
            payload["results"]["users"]["items"][0]["id"],
            str(entities["user"].source_id),
        )
        self.assertEqual(
            payload["results"]["menu_items"]["items"][0]["id"],
            str(entities["menu_item"].source_id),
        )
        self.assertEqual(
            payload["results"]["users"]["items"][0]["avatar_url"],
            "https://example.com/sara.jpg",
        )
        self.assertEqual(
            payload["results"]["menu_items"]["items"][0]["photo_url"],
            "https://example.com/spicy-ramen.jpg",
        )

    def test_search_endpoint_supports_single_type(self):
        entities = _index_search_data()

        response = self.client.get(
            "/api/search/",
            {"q": "ramen", "type": "users"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()

        self.assertEqual(payload["types"], ["users"])
        self.assertEqual(list(payload["results"]), ["users"])
        self.assertEqual(
            payload["results"]["users"]["items"][0]["id"],
            str(entities["user"].source_id),
        )

    def test_search_endpoint_supports_comma_separated_types(self):
        _index_search_data()

        response = self.client.get(
            "/api/search/",
            {"q": "ramen", "type": "posts,menu_items"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()

        self.assertEqual(payload["types"], ["posts", "menu_items"])
        self.assertEqual(
            list(payload["results"]),
            ["posts", "menu_items"],
        )

    def test_search_endpoint_supports_pagination(self):
        _index_search_data()

        response = self.client.get(
            "/api/search/",
            {"q": "ramen", "type": "posts", "page": 1, "page_size": 1},
        )

        self.assertEqual(response.status_code, 200)
        pagination = response.json()["results"]["posts"]["pagination"]

        self.assertEqual(pagination["page"], 1)
        self.assertEqual(pagination["page_size"], 1)
        self.assertEqual(pagination["total_items"], 1)
        self.assertEqual(pagination["total_pages"], 1)
        self.assertFalse(pagination["has_next"])
        self.assertFalse(pagination["has_previous"])

    def test_search_endpoint_empty_query_returns_empty_sections(self):
        _index_search_data()

        response = self.client.get(
            "/api/search/",
            {"q": "   ", "type": "all"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()

        self.assertEqual(payload["results"]["posts"]["items"], [])
        self.assertEqual(payload["results"]["users"]["items"], [])
        self.assertEqual(payload["results"]["menu_items"]["items"], [])

    def test_search_endpoint_rejects_unsupported_type(self):
        _index_search_data()

        response = self.client.get(
            "/api/search/",
            {"q": "ramen", "type": "restaurants"},
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("detail", response.json())

    def test_search_endpoint_rejects_invalid_page(self):
        _index_search_data()

        for page in ("0", "-1", "not-a-page"):
            with self.subTest(page=page):
                response = self.client.get(
                    "/api/search/",
                    {"q": "ramen", "page": page},
                )
                self.assertEqual(response.status_code, 400)

    def test_search_endpoint_rejects_invalid_page_size(self):
        _index_search_data()

        for page_size in ("0", "-1", "not-a-page"):
            with self.subTest(page_size=page_size):
                response = self.client.get(
                    "/api/search/",
                    {"q": "ramen", "page_size": page_size},
                )
                self.assertEqual(response.status_code, 400)

    def test_search_endpoint_rejects_invalid_ordering(self):
        _index_search_data()

        response = self.client.get(
            "/api/search/",
            {"q": "ramen", "type": "posts", "ordering": "random"},
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("detail", response.json())

    def test_search_endpoint_supports_per_entity_ordering(self):
        _index_search_data()

        response = self.client.get(
            "/api/search/",
            {
                "q": "ramen",
                "type": "posts,users,menu_items",
                "posts_ordering": "highest_rated",
                "users_ordering": "username",
                "menu_items_ordering": "price_high",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(set(response.json()["results"]), {
            "posts",
            "users",
            "menu_items",
        })

    def test_search_endpoint_serializes_nullable_fields(self):
        user = index_user(
            {
                "id": uuid.uuid4(),
                "username": "sara_atlas",
                "bio": "Food lover exploring ramen restaurants.",
                "cuisine": ["moroccan"],
                "language": ["en"],
            }
        )[0]
        menu_item = index_menu_item(
            {
                "id": uuid.uuid4(),
                "restaurant_id": None,
                "name": "Spicy Ramen",
                "description": None,
                "category": None,
                "photo_url": None,
                "price": None,
                "available": None,
            }
        )[0]
        index_post(
            {
                "id": uuid.uuid4(),
                "user_id": user.source_id,
                "restaurant_id": uuid.uuid4(),
                "menu_item_id": menu_item.source_id,
                "caption": "An unrated bowl of ramen.",
                "photo_url": "https://example.com/ramen.jpg",
                "rating": None,
                "created_at": timezone.now(),
            }
        )

        response = self.client.get(
            "/api/search/",
            {"q": "ramen", "type": "posts,menu_items"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()["results"]
        post_item = payload["posts"]["items"][0]
        menu_item_data = payload["menu_items"]["items"][0]

        self.assertIsNone(post_item["rating"])
        self.assertIsNone(menu_item_data["restaurant_id"])
        self.assertIsNone(menu_item_data["price"])
