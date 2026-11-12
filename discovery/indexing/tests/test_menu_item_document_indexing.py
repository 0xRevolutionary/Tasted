import uuid
from decimal import Decimal

from django.test import TestCase

from indexing.menu_item_indexing import (
    delete_menu_item,
    index_menu_item,
)
from indexing.models import MenuItemDocument


class MenuItemDocumentIndexingTests(TestCase):
    def _fake_menu_item(self):
        return {
            "id": uuid.uuid4(),
            "restaurant_id": uuid.uuid4(),
            "name": "Ramen",
            "description": "A brothy bowl of noodles.",
            "category": "noodles",
            "photo_url": "https://example.com/ramen.jpg",
            "price": 14.50,
            "available": True,
        }

    def test_index_menu_item_creates_document(self):
        menu_item = self._fake_menu_item()

        document, created = index_menu_item(menu_item)

        self.assertTrue(created)
        self.assertEqual(MenuItemDocument.objects.count(), 1)
        self.assertEqual(document.source_id, menu_item["id"])
        self.assertEqual(document.name, menu_item["name"])
        self.assertEqual(document.photo_url, menu_item["photo_url"])
        self.assertEqual(document.is_active, menu_item["available"])

    def test_index_menu_item_updates_existing_document(self):
        menu_item = self._fake_menu_item()

        first_document, _ = index_menu_item(menu_item)

        menu_item["name"] = "Spicy Ramen"
        second_document, created = index_menu_item(menu_item)

        self.assertFalse(created)
        self.assertEqual(first_document.source_id, second_document.source_id)
        self.assertEqual(second_document.name, menu_item["name"])

    def test_searchable_text_combines_fields(self):
        menu_item = self._fake_menu_item()
        menu_item["name"] = "Beef Tajine"
        menu_item["description"] = "Slow-cooked beef tajine"
        menu_item["category"] = "tagine"

        document, _ = index_menu_item(menu_item)

        self.assertIn("Beef Tajine", document.searchable_text)
        self.assertIn("Slow-cooked", document.searchable_text)
        self.assertIn("tagine", document.searchable_text.lower())

    def test_inactive_menu_items_are_still_indexed(self):
        menu_item = self._fake_menu_item()
        menu_item["available"] = False

        document, _ = index_menu_item(menu_item)

        self.assertFalse(document.is_active)

    def test_index_menu_item_normalizes_null_fields(self):
        menu_item = self._fake_menu_item()
        menu_item.update(
            {
                "restaurant_id": None,
                "name": None,
                "description": None,
                "category": None,
                "photo_url": None,
                "price": None,
                "available": None,
            }
        )

        document, created = index_menu_item(menu_item)

        self.assertTrue(created)
        self.assertIsNone(document.restaurant_id)
        self.assertEqual(document.name, "")
        self.assertEqual(document.description, "")
        self.assertEqual(document.category, "")
        self.assertEqual(document.photo_url, "")
        self.assertIsNone(document.price)
        self.assertTrue(document.is_active)

    def test_delete_menu_item_removes_document(self):
        menu_item = self._fake_menu_item()
        index_menu_item(menu_item)

        result = delete_menu_item(menu_item["id"])

        self.assertTrue(result)
        self.assertFalse(
            MenuItemDocument.objects.filter(source_id=menu_item["id"]).exists()
        )

    def test_delete_unknown_menu_item_returns_false(self):
        result = delete_menu_item(uuid.uuid4())

        self.assertFalse(result)
