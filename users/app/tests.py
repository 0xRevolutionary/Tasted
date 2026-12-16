
import uuid
from django.test import override_settings
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import AccessToken

from .models import Follow, User


@override_settings(INTERNAL_API_KEY="test-internal-key")
class UsersAPITests(APITestCase):
    password = "Test-password-123"

    @classmethod
    def setUpTestData(cls):
        cls.alice = cls.make_user("alice")
        cls.bob = cls.make_user("bob")

    @classmethod
    def make_user(cls, username):
        return User.objects.create_user(
            username=username,
            email=f"{username}@example.com",
            password=cls.password,
            role="food_lover",
            follower_count=0,
            apiKey=f"test-key-{username}",
        )

    def register(self, **changes):
        payload = {
            "username": "new_user",
            "email": "new@example.com",
            "password": self.password,
            "role": "food_lover",
        }
        payload.update(changes)
        return self.client.post(reverse("register"), payload, format="json")

    def login(self, **changes):
        payload = {"email": self.alice.email, "password": self.password}
        payload.update(changes)
        return self.client.post(reverse("login"), payload, format="json")

    def follow(self, target):
        return self.client.post(
            reverse("Follow"), {"followed_id": str(target)}, format="json"
        )

    def test_registration_hashes_password_and_returns_valid_tokens(self):
        response = self.register(username=" NEW_USER ", email=" NEW@EXAMPLE.COM ")
        self.assertEqual(response.status_code, 200)
        user = User.objects.get(email="new@example.com")
        self.assertEqual(user.username, "new_user")
        self.assertTrue(user.check_password(self.password))
        self.assertNotEqual(user.password, self.password)
        self.assertEqual(user.follower_count, 0)
        self.assertTrue(user.apiKey)
        token = AccessToken(response.data["access"])
        self.assertEqual(str(token["user_id"]), str(user.id))
        self.assertEqual(token["role"], "food_lover")
        self.assertIn("refresh", response.data)

    def test_business_registration(self):
        response = self.register(role="food_business")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(User.objects.get(username="new_user").role, "food_business")

    def test_invalid_registration_does_not_create_users(self):
        cases = [
            ({"email": ""}, 400),
            ({"username": "bad name"}, 400),
            ({"password": "short"}, 400),
            ({"password": "x" * 129}, 400),
            ({"username": 123}, 400),
            ({"email": "not-an-email"}, 409),
            ({"role": "admin"}, 409),
        ]
        for payload, expected in cases:
            with self.subTest(payload=payload):
                response = self.register(**payload)
                self.assertEqual(response.status_code, expected)
                self.assertEqual(User.objects.count(), 2)

    def test_duplicate_identity_is_rejected(self):
        for payload in ({"username": "ALICE"}, {"email": "ALICE@EXAMPLE.COM"}):
            with self.subTest(payload=payload):
                self.assertEqual(self.register(**payload).status_code, 409)
                self.assertEqual(User.objects.count(), 2)

    def test_login_token_authenticates_protected_request(self):
        response = self.login(email=" ALICE@EXAMPLE.COM ")
        self.assertEqual(response.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        profile = self.client.get(reverse("GetUserById"), {"user_id": str(self.alice.id)})
        self.assertEqual(profile.status_code, 200)
        self.assertEqual(profile.data["username"], "alice")
        self.assertNotIn("password", profile.data)
        self.assertNotIn("apiKey", profile.data)

    def test_wrong_password_or_unknown_email_cannot_login(self):
        for payload in ({"password": "wrong-password"}, {"email": "unknown@example.com"}):
            with self.subTest(payload=payload):
                response = self.login(**payload)
                self.assertEqual(response.status_code, 401)
                self.assertNotIn("access", response.data)

    def test_refresh_returns_valid_access_token(self):
        login = self.login()
        self.assertEqual(login.status_code, 200)
        response = self.client.post(
            reverse("token_refresh"), {"refresh": login.data["refresh"]}, format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(str(AccessToken(response.data["access"])["user_id"]), str(self.alice.id))

    def test_invalid_refresh_token_is_rejected(self):
        response = self.client.post(reverse("token_refresh"), {"refresh": "invalid"}, format="json")
        self.assertEqual(response.status_code, 401)

    def test_anonymous_requests_cannot_modify_accounts(self):
        for method, route in (("put", "updateUserInfo"), ("put", "changeUserPass"),
                              ("post", "Follow"), ("post", "generateApiKey")):
            with self.subTest(route=route):
                response = getattr(self.client, method)(reverse(route), {}, format="json")
                self.assertEqual(response.status_code, 401)
        self.assertFalse(Follow.objects.exists())

    def test_profile_update_only_changes_authenticated_user(self):
        self.client.force_authenticate(self.alice)
        response = self.client.put(reverse("updateUserInfo"), {
            "id": str(self.bob.id), "bio": "I enjoy cooking",
            "languages": "English, French", "cuisine": "Italian",
            "price_range": "1,2",
        }, format="json")
        self.assertEqual(response.status_code, 200)
        self.alice.refresh_from_db()
        self.bob.refresh_from_db()
        self.assertEqual(self.alice.bio, "I enjoy cooking")
        self.assertEqual(self.alice.language, ["English", "French"])
        self.assertEqual(self.alice.cuisine, ["Italian"])
        self.assertEqual(self.alice.price_range, [1, 2])
        self.assertEqual(self.bob.bio, "")

    def test_invalid_profile_update_is_not_persisted(self):
        self.client.force_authenticate(self.alice)
        for payload, status in (({"email": self.bob.email}, 409),
                                ({"bio": "x" * 501}, 400),
                                ({"price_range": "invalid"}, 400)):
            with self.subTest(payload=payload):
                response = self.client.put(reverse("updateUserInfo"), payload, format="json")
                self.assertEqual(response.status_code, status)
                self.alice.refresh_from_db()
                self.assertEqual(self.alice.email, "alice@example.com")
                self.assertEqual(self.alice.bio, "")
                self.assertEqual(self.alice.price_range, [])

    def test_password_change_requires_correct_current_password(self):
        self.client.force_authenticate(self.alice)
        response = self.client.put(reverse("changeUserPass"), {
            "old_password": "wrong-password", "new_password": "New-password-456",
        }, format="json")
        self.assertEqual(response.status_code, 400)
        self.alice.refresh_from_db()
        self.assertTrue(self.alice.check_password(self.password))

    def test_password_change_replaces_login_credentials(self):
        self.client.force_authenticate(self.alice)
        response = self.client.put(reverse("changeUserPass"), {
            "old_password": self.password, "new_password": "New-password-456",
        }, format="json")
        self.assertEqual(response.status_code, 200)
        self.client.force_authenticate(user=None)
        self.assertEqual(self.login().status_code, 401)
        self.assertEqual(self.login(password="New-password-456").status_code, 200)

    def test_follow_and_unfollow_keep_counts_consistent(self):
        self.client.force_authenticate(self.alice)
        self.assertEqual(self.follow(self.bob.id).status_code, 200)
        self.assertEqual(self.follow(self.bob.id).status_code, 400)
        self.bob.refresh_from_db()
        self.assertEqual(self.bob.follower_count, 1)
        self.assertEqual(Follow.objects.filter(follower_id=self.alice.id, following_id=self.bob.id).count(), 1)
        for expected in (200, 400):
            response = self.client.post(reverse("Unfollow"), {"followed_id": str(self.bob.id)}, format="json")
            self.assertEqual(response.status_code, expected)
        self.bob.refresh_from_db()
        self.assertEqual(self.bob.follower_count, 0)
        self.assertFalse(Follow.objects.exists())

    def test_invalid_follow_targets_do_not_create_relationships(self):
        self.client.force_authenticate(self.alice)
        for target, expected in ((self.alice.id, 400), ("not-a-uuid", 400), (uuid.uuid4(), 404)):
            with self.subTest(target=target):
                self.assertEqual(self.follow(target).status_code, expected)
        self.assertFalse(Follow.objects.exists())

    def test_friends_require_mutual_follows(self):
        self.client.force_authenticate(self.alice)
        self.assertEqual(self.follow(self.bob.id).status_code, 200)
        params = {"user_id": str(self.alice.id)}
        response = self.client.get(reverse("GetFriends"), params)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, [])
        self.client.force_authenticate(self.bob)
        self.assertEqual(self.follow(self.alice.id).status_code, 200)
        response = self.client.get(reverse("GetFriends"), params)
        self.assertEqual(response.status_code, 200)
        self.assertEqual([str(friend["id"]) for friend in response.data], [str(self.bob.id)])

    def test_internal_api_rejects_missing_or_wrong_key(self):
        for headers in ({}, {"HTTP_X_INTERNAL_API_KEY": "wrong-key"}):
            with self.subTest(headers=headers):
                response = self.client.get(reverse("GetUsers"), **headers)
                self.assertEqual(response.status_code, 401)

    def test_internal_api_accepts_correct_key(self):
        response = self.client.get(reverse("GetUsers"), HTTP_X_INTERNAL_API_KEY="test-internal-key")
        self.assertEqual(response.status_code, 200)
        self.assertEqual({row["username"] for row in response.data}, {"alice", "bob"})

    def test_api_key_rotation_invalidates_previous_key(self):
        old_key = self.alice.apiKey
        self.client.force_authenticate(self.alice)
        response = self.client.post(reverse("generateApiKey"), {}, format="json")
        self.assertEqual(response.status_code, 200)
        new_key = response.data["apiKey"]
        self.assertNotEqual(new_key, old_key)
        self.alice.refresh_from_db()
        self.assertEqual(self.alice.apiKey, new_key)
        self.client.force_authenticate(user=None)
        for key, expected in ((old_key, 400), (new_key, 200)):
            with self.subTest(key=key):
                response = self.client.get(reverse("getUserByApi"), {"apiKey": key},
                                           HTTP_X_INTERNAL_API_KEY="test-internal-key")
                self.assertEqual(response.status_code, expected)
                if expected == 200:
                    self.assertEqual(str(response.data["uuid"]), str(self.alice.id))
