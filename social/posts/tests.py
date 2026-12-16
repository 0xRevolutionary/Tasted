"""Social API tests; external HTTP calls are mocked at the service boundary."""
import json
import uuid
from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from urllib.error import URLError

from django.test import override_settings
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Comment, Like, Post


@override_settings(INTERNAL_API_KEY="test-internal-key")
class SocialAPITests(APITestCase):
    def setUp(self):
        self.owner = SimpleNamespace(id=uuid.uuid4(), role="food_lover", is_authenticated=True)
        self.other = SimpleNamespace(id=uuid.uuid4(), role="food_lover", is_authenticated=True)
        self.restaurant_id = uuid.uuid4()
        self.post = Post.objects.create(user_id=self.owner.id, restaurant_id=self.restaurant_id,
            caption="Great pasta", photo_url="https://example.com/pasta.jpg", rating=5)
        self.client.force_authenticate(self.owner)
        # Unexpected calls must never reach a real service during these tests.
        self.http_patch = patch("posts.serializers.urlopen", side_effect=AssertionError("Unexpected HTTP call"))
        self.http = self.http_patch.start()
        self.addCleanup(self.http_patch.stop)

    def restaurant_response(self, payload):
        response = MagicMock()
        response.__enter__.return_value.status = 200
        response.__enter__.return_value.read.return_value = json.dumps(payload).encode()
        return response

    def create_post(self, **changes):
        payload = {"restaurant_id": str(self.restaurant_id), "caption": "Delicious",
                   "photo_url": "https://example.com/meal.jpg", "rating": 4}
        payload.update(changes)
        return self.client.post(reverse("post-list"), payload, format="json")

    def test_create_review_uses_authenticated_author(self):
        self.http.side_effect = None
        self.http.return_value = self.restaurant_response({"id": str(self.restaurant_id)})
        response = self.create_post(user_id=str(self.other.id), post_type="food_business")
        self.assertEqual(response.status_code, 201)
        post = Post.objects.get(pk=response.data["id"])
        self.assertEqual(post.user_id, self.owner.id)
        self.assertEqual(post.post_type, "food_lover")
        self.assertEqual(post.rating, 4)
        self.assertEqual(response.data["likes_count"], 0)

    def test_review_requires_rating_in_range(self):
        self.http.side_effect = None
        self.http.return_value = self.restaurant_response({"id": str(self.restaurant_id)})
        for rating in (None, 0, 6):
            with self.subTest(rating=rating):
                response = self.create_post(rating=rating)
                self.assertEqual(response.status_code, 400)
                self.assertIn("rating", response.data)
        self.assertEqual(Post.objects.count(), 1)

    def test_restaurant_outage_does_not_create_post(self):
        self.http.side_effect = URLError("Service unavailable")
        self.assertEqual(self.create_post().status_code, 503)
        self.assertEqual(Post.objects.count(), 1)

    def test_menu_item_must_belong_to_selected_restaurant(self):
        item_id = uuid.uuid4()
        self.http.side_effect = [
            self.restaurant_response({"id": str(self.restaurant_id)}),
            self.restaurant_response({"id": str(item_id), "restaurant_id": str(uuid.uuid4())}),
        ]
        response = self.create_post(menu_item_id=str(item_id))
        self.assertEqual(response.status_code, 400)
        self.assertIn("menu_item_id", response.data)
        self.assertEqual(Post.objects.count(), 1)

    def test_business_can_publish_unrated_post_for_own_restaurant(self):
        business = SimpleNamespace(id=uuid.uuid4(), role="food_business", is_authenticated=True)
        self.client.force_authenticate(business)
        self.http.side_effect = [self.restaurant_response({"id": str(self.restaurant_id)}),
                                 self.restaurant_response([{"id": str(self.restaurant_id)}])]
        response = self.client.post(reverse("post-list"), {"restaurant_id": str(self.restaurant_id),
            "caption": "Our menu", "photo_url": "https://example.com/menu.jpg"}, format="json")
        self.assertEqual(response.status_code, 201)
        post = Post.objects.get(pk=response.data["id"])
        self.assertIsNone(post.rating)
        self.assertEqual(post.post_type, "food_business")

    def test_business_cannot_rate_itself(self):
        self.client.force_authenticate(SimpleNamespace(id=uuid.uuid4(), role="food_business", is_authenticated=True))
        self.http.side_effect = None
        self.http.return_value = self.restaurant_response({"id": str(self.restaurant_id)})
        self.assertEqual(self.create_post().status_code, 400)
        self.assertEqual(Post.objects.count(), 1)

    def test_non_owner_cannot_edit_or_delete_post(self):
        self.client.force_authenticate(self.other)
        url = reverse("post-detail", args=[self.post.id])
        self.assertEqual(self.client.patch(url, {"caption": "Changed"}, format="json").status_code, 403)
        self.assertEqual(self.client.delete(url).status_code, 403)
        self.post.refresh_from_db()
        self.assertEqual(self.post.caption, "Great pasta")

    def test_owner_can_edit_caption(self):
        response = self.client.patch(reverse("post-detail", args=[self.post.id]),
                                     {"caption": "Updated review"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.post.refresh_from_db()
        self.assertEqual(self.post.caption, "Updated review")
        self.http.assert_not_called()

    def test_like_and_unlike_are_idempotent(self):
        url = reverse("post-like", args=[self.post.id])
        for _ in range(2):
            response = self.client.post(url)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.data, {"is_liked": True, "likes_count": 1})
        self.assertEqual(Like.objects.count(), 1)
        for _ in range(2):
            response = self.client.delete(url)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.data, {"is_liked": False, "likes_count": 0})
        self.assertFalse(Like.objects.exists())

    def test_comment_author_cannot_be_spoofed(self):
        response = self.client.post(reverse("comment-list"), {"post": str(self.post.id),
            "text": "Looks good", "user_id": str(self.other.id)}, format="json")
        self.assertEqual(response.status_code, 201)
        comment = Comment.objects.get(pk=response.data["id"])
        self.assertEqual(comment.user_id, self.owner.id)
        self.client.force_authenticate(self.other)
        url = reverse("comment-detail", args=[comment.id])
        self.assertEqual(self.client.delete(url).status_code, 403)
        self.assertTrue(Comment.objects.filter(pk=comment.id).exists())

    def test_comment_cannot_be_moved_to_another_post(self):
        comment = Comment.objects.create(post=self.post, user_id=self.owner.id, text="Hello")
        other_post = Post.objects.create(user_id=self.other.id, restaurant_id=self.restaurant_id,
            caption="Other", photo_url="https://example.com/other.jpg", rating=3)
        response = self.client.patch(reverse("comment-detail", args=[comment.id]),
                                     {"post": str(other_post.id)}, format="json")
        self.assertEqual(response.status_code, 400)
        comment.refresh_from_db()
        self.assertEqual(comment.post_id, self.post.id)

    def test_deleting_post_removes_comments_and_likes(self):
        Comment.objects.create(post=self.post, user_id=self.other.id, text="Hello")
        Like.objects.create(post=self.post, user_id=self.other.id)
        response = self.client.delete(reverse("post-detail", args=[self.post.id]))
        self.assertEqual(response.status_code, 204)
        self.assertFalse(Post.objects.exists())
        self.assertFalse(Comment.objects.exists())
        self.assertFalse(Like.objects.exists())

    def test_invalid_feed_filter_returns_400(self):
        response = self.client.get(reverse("post-list"), {"restaurant_id": "invalid"})
        self.assertEqual(response.status_code, 400)

    def test_anonymous_cannot_create_post(self):
        self.client.force_authenticate(user=None)
        self.assertIn(self.create_post().status_code, (401, 403))
        self.assertEqual(Post.objects.count(), 1)

    def test_internal_posts_require_correct_key(self):
        self.client.force_authenticate(user=None)
        for key, expected in (("", 403), ("wrong", 403), ("test-internal-key", 200)):
            with self.subTest(key=key):
                response = self.client.get(reverse("internal-post-list"), HTTP_X_INTERNAL_API_KEY=key)
                self.assertEqual(response.status_code, expected)
