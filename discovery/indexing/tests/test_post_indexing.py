import uuid

from django.test import TestCase

from indexing.menu_item_indexing import index_menu_item
from indexing.models import PostDocument
from indexing.post_indexing import delete_post, index_post
from indexing.user_indexing import index_user


class PostIndexingTests(TestCase):
    def _fake_post(self):
        return {
            "id": uuid.uuid4(),
            "user_id": uuid.uuid4(),
            "restaurant_id": uuid.uuid4(),
            "menu_item_id": None,
            "caption": "Delicious chicken tajine",
            "photo_url": "https://example.com/tajine.jpg",
            "rating": 5,
            "created_at": self._now(),
        }

    def _now(self):
        from django.utils import timezone

        return timezone.now()

    def test_index_post_creates_document(self):
        post = self._fake_post()

        document, created = index_post(post)

        self.assertTrue(created)
        self.assertEqual(PostDocument.objects.count(), 1)
        self.assertEqual(document.source_id, post["id"])
        self.assertEqual(document.caption, post["caption"])

    def test_index_post_updates_existing_document(self):
        post = self._fake_post()

        first_document, first_created = index_post(post)

        post["caption"] = "Updated chicken tajine caption"
        second_document, second_created = index_post(post)

        self.assertTrue(first_created)
        self.assertFalse(second_created)
        self.assertEqual(first_document.id, second_document.id)
        self.assertEqual(PostDocument.objects.count(), 1)
        self.assertEqual(
            second_document.caption,
            "Updated chicken tajine caption",
        )

    def test_index_post_accepts_unrated_post(self):
        post = self._fake_post()
        post["rating"] = None

        document, created = index_post(post)

        self.assertTrue(created)
        self.assertIsNone(document.rating)

    def test_delete_post_removes_document(self):
        post = self._fake_post()
        index_post(post)

        result = delete_post(post["id"])

        self.assertTrue(result)
        self.assertFalse(PostDocument.objects.filter(source_id=post["id"]).exists())

    def test_delete_unknown_post(self):
        result = delete_post(uuid.uuid4())

        self.assertFalse(result)

    def test_searchable_text_combines_referenced_names(self):
        author = index_user(
            {
                "id": uuid.uuid4(),
                "username": "Ada Eatswell",
                "bio": "Food lover.",
                "avatar_url": "https://example.com/ada.jpg",
                "follower_count": 10,
                "role": "food_lover",
                "cuisine": ["moroccan"],
                "language": ["en"],
                "price_range": [1],
            }
        )[0]
        restaurant = index_user(
            {
                "id": uuid.uuid4(),
                "username": "Ramen Room",
                "bio": "A cozy place.",
                "avatar_url": "https://example.com/ramen-room.jpg",
                "follower_count": 20,
                "role": "restaurant",
                "cuisine": ["japanese"],
                "language": ["en"],
                "price_range": [2],
            }
        )[0]
        menu_item = index_menu_item(
            {
                "id": uuid.uuid4(),
                "restaurant_id": restaurant.source_id,
                "name": "Tonkotsu Ramen",
                "description": "A rich broth.",
                "category": "noodles",
                "photo_url": "https://example.com/tonkotsu.jpg",
                "price": 14.50,
                "available": True,
            }
        )[0]
        post = index_post(
            {
                "id": uuid.uuid4(),
                "user_id": author.source_id,
                "restaurant_id": restaurant.source_id,
                "menu_item_id": menu_item.source_id,
                "caption": "A quiet evening at Ramen Room",
                "photo_url": "https://example.com/ramen.jpg",
                "rating": 5,
                "created_at": self._now(),
            }
        )[0]

        searchable_text = post.searchable_text.lower()

        self.assertEqual(post.author_name, author.username)
        self.assertEqual(post.author_avatar_url, author.avatar_url)
        self.assertEqual(post.restaurant_name, restaurant.username)
        self.assertEqual(post.menu_item_name, menu_item.name)
        self.assertIn(post.caption.lower(), searchable_text)
        self.assertIn(author.username.lower(), searchable_text)
        self.assertIn(restaurant.username.lower(), searchable_text)
        self.assertIn(menu_item.name.lower(), searchable_text)

    def test_searchable_text_only_contains_caption_without_related_documents(self):
        post = self._fake_post()

        document, created = index_post(post)

        self.assertTrue(created)
        self.assertEqual(document.searchable_text, post["caption"])
        self.assertEqual(document.author_name, "")
        self.assertEqual(document.author_avatar_url, "")
        self.assertEqual(document.restaurant_name, "")
        self.assertEqual(document.menu_item_name, "")
