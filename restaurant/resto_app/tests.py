"""Restaurant API regression tests using isolated database records."""
import uuid
from types import SimpleNamespace

from django.test import override_settings
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import MenuItems, OrderRequest, Restaurant


@override_settings(INTERNAL_API_KEY="test-internal-key")
class RestaurantAPITests(APITestCase):
    def setUp(self):
        self.owner = SimpleNamespace(id=uuid.uuid4(), role="food_business", is_authenticated=True)
        self.other = SimpleNamespace(id=uuid.uuid4(), role="food_business", is_authenticated=True)
        self.customer = SimpleNamespace(id=uuid.uuid4(), role="food_lover", is_authenticated=True)
        self.restaurant = Restaurant.objects.create(name="Tasted Kitchen", business_user_id=self.owner.id)
        self.other_restaurant = Restaurant.objects.create(name="Other Kitchen", business_user_id=self.other.id)
        self.item = MenuItems.objects.create(restaurant_id=self.restaurant.id, name="Pasta", price="12.50")

    def order(self, **changes):
        payload = {"item_id": str(self.item.id), "resto_id": str(self.restaurant.id)}
        payload.update(changes)
        return self.client.post(reverse("createOrder"), payload, format="json")

    def test_only_business_accounts_can_create_restaurants(self):
        self.client.force_authenticate(self.customer)
        response = self.client.post(reverse("resto-create"), {"name": "Forbidden"}, format="json")
        self.assertEqual(response.status_code, 403)
        self.assertEqual(Restaurant.objects.count(), 2)

    def test_business_can_create_one_restaurant(self):
        owner = SimpleNamespace(id=uuid.uuid4(), role="food_business", is_authenticated=True)
        self.client.force_authenticate(owner)
        for expected in (200, 400):
            response = self.client.post(reverse("resto-create"), {"name": "New Kitchen"}, format="json")
            self.assertEqual(response.status_code, expected)
        self.assertEqual(Restaurant.objects.filter(business_user_id=owner.id).count(), 1)

    def test_anonymous_cannot_create_restaurant(self):
        response = self.client.post(reverse("resto-create"), {"name": "Forbidden"}, format="json")
        self.assertIn(response.status_code, (401, 403))
        self.assertEqual(Restaurant.objects.count(), 2)

    def test_public_menu_contains_only_requested_restaurant(self):
        MenuItems.objects.create(restaurant_id=self.other_restaurant.id, name="Soup", price="5")
        response = self.client.get(reverse("getMainMenu"), {"resto_id": str(self.restaurant.id)})
        self.assertEqual(response.status_code, 200)
        self.assertEqual([row["id"] for row in response.data], [str(self.item.id)])

    def test_menu_creation_assigns_owner_restaurant(self):
        self.client.force_authenticate(self.owner)
        response = self.client.post(reverse("adding-menu"), {
            "name": "Soup", "price": "5.00", "restaurant_id": str(self.other_restaurant.id),
        }, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(MenuItems.objects.get(name="Soup").restaurant_id, self.restaurant.id)

    def test_negative_price_and_duplicate_item_are_rejected(self):
        self.client.force_authenticate(self.owner)
        for payload in ({"name": "Soup", "price": "-1"}, {"name": "Pasta", "price": "10"}):
            with self.subTest(payload=payload):
                response = self.client.post(reverse("adding-menu"), payload, format="json")
                self.assertEqual(response.status_code, 400)
        self.assertEqual(MenuItems.objects.count(), 1)

    def test_other_owner_cannot_update_or_delete_menu_item(self):
        self.client.force_authenticate(self.other)
        url = f"{reverse('update-menu')}?item_id={self.item.id}"
        self.assertEqual(self.client.patch(url, {"price": "1"}, format="json").status_code, 400)
        url = f"{reverse('deleteItem')}?item_id={self.item.id}"
        self.assertEqual(self.client.delete(url).status_code, 400)
        self.item.refresh_from_db()
        self.assertEqual(str(self.item.price), "12.5000")

    def test_order_uses_authenticated_customer_and_pending_status(self):
        self.client.force_authenticate(self.customer)
        response = self.order(user_id=str(self.other.id), status="done")
        self.assertEqual(response.status_code, 200)
        order = OrderRequest.objects.get()
        self.assertEqual(order.user_id, self.customer.id)
        self.assertEqual(order.menu_item_id, self.item.id)
        self.assertEqual(order.status, "pending")

    def test_invalid_order_relationships_are_rejected(self):
        self.client.force_authenticate(self.customer)
        for payload in ({"resto_id": str(self.other_restaurant.id)}, {"item_id": "invalid"},
                        {"item_id": str(uuid.uuid4())}):
            with self.subTest(payload=payload):
                self.assertEqual(self.order(**payload).status_code, 400)
        self.assertFalse(OrderRequest.objects.exists())

    def test_business_cannot_place_customer_order(self):
        self.client.force_authenticate(self.owner)
        self.assertEqual(self.order().status_code, 403)
        self.assertFalse(OrderRequest.objects.exists())

    def test_orders_are_private_and_only_owner_can_complete(self):
        order = OrderRequest.objects.create(user_id=self.customer.id, menu_item_id=self.item.id,
                                            resto_id=self.restaurant.id, status="pending")
        self.client.force_authenticate(self.other)
        for route in ("get-order", "restaurant-orders"):
            response = self.client.get(reverse(route))
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.data, [])
        url = f"{reverse('restaurant-orders')}?order_id={order.id}"
        self.assertEqual(self.client.delete(url).status_code, 404)
        self.assertTrue(OrderRequest.objects.filter(pk=order.pk).exists())
        self.client.force_authenticate(self.owner)
        response = self.client.get(reverse("restaurant-orders"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual([row["id"] for row in response.data], [str(order.id)])
        self.assertEqual(self.client.delete(url).status_code, 200)
        self.assertFalse(OrderRequest.objects.exists())

    def test_internal_menu_requires_correct_key(self):
        for key, expected in (("", 403), ("wrong", 403), ("test-internal-key", 200)):
            with self.subTest(key=key):
                response = self.client.get(reverse("all-menu-items"), HTTP_X_INTERNAL_API_KEY=key)
                self.assertEqual(response.status_code, expected)
