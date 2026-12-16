"""Search API tests exercise real index queries, ordering and pagination."""
import uuid

from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from indexing.models import MenuItemDocument, PostDocument, UserDocument


class SearchAPITests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.users = [UserDocument.objects.create(source_id=uuid.uuid4(), username=name,
                     searchable_text=f"{name} pizza enthusiast") for name in ("alice", "bob", "carol")]
        UserDocument.objects.create(source_id=uuid.uuid4(), username="outsider", searchable_text="sushi")
        for rating in (None, 2, 5):
            PostDocument.objects.create(source_id=uuid.uuid4(), user_id=uuid.uuid4(),
                restaurant_id=uuid.uuid4(), caption="Pizza review", photo_url="https://example.com/pizza.jpg",
                rating=rating, searchable_text="pizza", published_at=timezone.now())
        for name, price in (("Budget pizza", "5"), ("Special pizza", "20"), ("Unpriced pizza", None)):
            MenuItemDocument.objects.create(source_id=uuid.uuid4(), name=name, price=price, searchable_text="pizza")

    def search(self, **params):
        response = self.client.get(reverse("search"), {"q": "pizza", **params})
        self.assertEqual(response.status_code, 200, response.data)
        return response.data

    def test_public_search_returns_all_entity_sections(self):
        data = self.search(q="  PIZZA  ")
        self.assertEqual(data["query"], "PIZZA")
        self.assertEqual(set(data["results"]), {"users", "posts", "menu_items"})
        for section in data["results"].values():
            self.assertEqual(section["pagination"]["total_items"], 3)

    def test_type_filter_and_source_ids(self):
        data = self.search(type="users")
        self.assertEqual(list(data["results"]), ["users"])
        self.assertEqual([row["id"] for row in data["results"]["users"]["items"]],
                         [str(user.source_id) for user in self.users])

    def test_duplicate_types_are_normalized(self):
        data = self.search(type=" users,users, posts ")
        self.assertEqual(data["types"], ["users", "posts"])

    def test_empty_and_unmatched_queries_return_no_results(self):
        for query in ("", "   ", "no-matching-document"):
            with self.subTest(query=query):
                for section in self.search(q=query)["results"].values():
                    self.assertEqual(section["items"], [])
                    self.assertEqual(section["pagination"]["total_items"], 0)

    def test_pagination_has_no_duplicates_and_correct_metadata(self):
        first = self.search(type="users", page_size=2)["results"]["users"]
        second = self.search(type="users", page_size=2, page=2)["results"]["users"]
        self.assertEqual([row["username"] for row in first["items"] + second["items"]], ["alice", "bob", "carol"])
        self.assertEqual(first["pagination"], {"page": 1, "page_size": 2, "total_items": 3,
                         "total_pages": 2, "has_next": True, "has_previous": False})
        self.assertFalse(second["pagination"]["has_next"])
        self.assertTrue(second["pagination"]["has_previous"])

    def test_out_of_range_page_returns_empty_items(self):
        section = self.search(type="users", page=99)["results"]["users"]
        self.assertEqual(section["items"], [])
        self.assertEqual(section["pagination"]["total_items"], 3)

    def test_rating_order_keeps_unrated_posts_last(self):
        for ordering, expected in (("highest_rated", [5, 2, None]), ("lowest_rated", [2, 5, None])):
            with self.subTest(ordering=ordering):
                rows = self.search(type="posts", ordering=ordering)["results"]["posts"]["items"]
                self.assertEqual([row["rating"] for row in rows], expected)

    def test_price_order_keeps_unpriced_items_last(self):
        for ordering, expected in (("price_low", ["5.0000", "20.0000", None]),
                                   ("price_high", ["20.0000", "5.0000", None])):
            with self.subTest(ordering=ordering):
                rows = self.search(type="menu_items", ordering=ordering)["results"]["menu_items"]["items"]
                self.assertEqual([row["price"] for row in rows], expected)

    def test_entity_ordering_overrides_global_ordering(self):
        data = self.search(type="users,menu_items", ordering="newest", users_ordering="username",
                           menu_items_ordering="price_low")
        self.assertEqual(data["results"]["users"]["items"][0]["username"], "alice")
        self.assertEqual(data["results"]["menu_items"]["items"][0]["price"], "5.0000")

    def test_invalid_parameters_return_400(self):
        for params in ({"type": "unknown"}, {"page": "abc"}, {"page": 0}, {"page_size": 0},
                       {"page_size": 101}, {"page_size": "abc"}, {"type": "users", "ordering": "price_low"}):
            with self.subTest(params=params):
                response = self.client.get(reverse("search"), {"q": "pizza", **params})
                self.assertEqual(response.status_code, 400)
                self.assertIn("detail", response.data)
