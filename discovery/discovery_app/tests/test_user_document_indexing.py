import uuid

from django.test import TestCase

from discovery_app.indexing.user_indexing import delete_user, index_user
from discovery_app.models import UserDocument


class UserDocumentIndexingTests(TestCase):
    def _fake_user(self):
        return {
            "id": uuid.uuid4(),
            "username": "sara_atlas",
            "bio": "Food lover exploring new restaurants.",
            "cuisine": ["moroccan", "japanese"],
            "language": ["en"],
        }

    def test_index_user_creates_document(self):
        user = self._fake_user()

        document, created = index_user(user)

        self.assertTrue(created)
        self.assertEqual(UserDocument.objects.count(), 1)
        self.assertEqual(document.username, user["username"])
        self.assertEqual(document.source_id, user["id"])
        self.assertIn(user["username"], document.searchable_text)

    def test_index_user_updates_existing_document(self):
        user = self._fake_user()

        first_document, _ = index_user(user)

        user["bio"] = "Updated bio"
        second_document, created = index_user(user)

        self.assertFalse(created)
        self.assertEqual(first_document.source_id, second_document.source_id)
        self.assertEqual(second_document.bio, user["bio"])
        self.assertIn("Updated bio", second_document.searchable_text)

    def test_searchable_text_combines_profile_fields(self):
        user = self._fake_user()
        user["cuisine"] = ["moroccan", "vegetarian"]

        document, _ = index_user(user)

        self.assertIn("sara_atlas", document.searchable_text)
        self.assertIn("moroccan", document.searchable_text)
        self.assertIn("vegetarian", document.searchable_text)

    def test_unindexed_profile_fields_are_not_stored(self):
        user = self._fake_user()
        user["display_name"] = "Sara Atlas"
        user["avatar_url"] = "https://example.com/sara.jpg"
        user["follower_count"] = 12
        user["price_range"] = [1, 2]

        document, _ = index_user(user)

        self.assertFalse(hasattr(document, "display_name"))
        self.assertFalse(hasattr(document, "avatar_url"))
        self.assertFalse(hasattr(document, "follower_count"))
        self.assertFalse(hasattr(document, "price_range_preferences"))

    def test_delete_user_removes_document(self):
        user = self._fake_user()
        index_user(user)

        result = delete_user(user["id"])

        self.assertTrue(result)
        self.assertFalse(
            UserDocument.objects.filter(source_id=user["id"]).exists()
        )

    def test_delete_unknown_user_returns_false(self):
        result = delete_user(uuid.uuid4())

        self.assertFalse(result)
