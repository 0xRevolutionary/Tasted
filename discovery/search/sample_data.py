import uuid
from datetime import datetime, timezone

# Fixed UUIDs make our sample data predictable across runs.

USER_1 = uuid.UUID("b2b2b2b2-2222-4444-8888-222222222222")
USER_2 = uuid.UUID("b3b3b3b3-3333-4444-8888-333333333333")
USER_3 = uuid.UUID("b4b4b4b4-4444-4444-8888-444444444444")

RESTAURANT_1 = uuid.UUID("c3c3c3c3-3333-4444-8888-333333333333")
RESTAURANT_2 = uuid.UUID("c4c4c4c4-4444-4444-8888-444444444444")
RESTAURANT_3 = uuid.UUID("c5c5c5c5-5555-4444-8888-555555555555")

MENU_ITEM_1 = uuid.UUID("d1d1d1d1-1111-4444-8888-111111111111")
MENU_ITEM_2 = uuid.UUID("d2d2d2d2-2222-4444-8888-222222222222")
MENU_ITEM_3 = uuid.UUID("d3d3d3d3-3333-4444-8888-333333333333")


FAKE_POSTS = [
    {
        "id": uuid.UUID("a1a1a1a1-1111-4444-8888-111111111111"),
        "user_id": USER_1,
        "restaurant_id": RESTAURANT_1,
        "menu_item_id": MENU_ITEM_1,
        "rating": 5,
        "caption": "Amazing homemade chicken ramen!",
        "photo_url": "https://example.com/ramen.jpg",
        "created_at": datetime(2026, 10, 20, 12, 0, tzinfo=timezone.utc),
    },
    {
        "id": uuid.UUID("a2a2a2a2-2222-4444-8888-222222222222"),
        "user_id": USER_2,
        "restaurant_id": RESTAURANT_2,
        "menu_item_id": MENU_ITEM_2,
        "rating": 4,
        "caption": "Delicious margherita pizza with fresh basil.",
        "photo_url": "https://example.com/pizza.jpg",
        "created_at": datetime(2026, 10, 21, 14, 30, tzinfo=timezone.utc),
    },
    {
        "id": uuid.UUID("a3a3a3a3-3333-4444-8888-333333333333"),
        "user_id": USER_1,
        "restaurant_id": RESTAURANT_1,
        "menu_item_id": None,
        "rating": 3,
        "caption": "The restaurant atmosphere was nice.",
        "photo_url": "https://example.com/restaurant.jpg",
        "created_at": datetime(2026, 10, 22, 18, 0, tzinfo=timezone.utc),
    },
    {
        "id": uuid.UUID("a4a4a4a4-4444-4444-8888-444444444444"),
        "user_id": USER_3,
        "restaurant_id": RESTAURANT_3,
        "menu_item_id": MENU_ITEM_3,
        "rating": 5,
        "caption": "Perfect chocolate cake and coffee!",
        "photo_url": "https://example.com/cake.jpg",
        "created_at": datetime(2026, 10, 23, 10, 15, tzinfo=timezone.utc),
    },
    {
        "id": uuid.UUID("a5a5a5a5-5555-4444-8888-555555555555"),
        "user_id": USER_2,
        "restaurant_id": RESTAURANT_2,
        "menu_item_id": None,
        "rating": 2,
        "caption": "The service was slow, but the food was okay.",
        "photo_url": "https://example.com/food.jpg",
        "created_at": datetime(2026, 10, 24, 16, 0, tzinfo=timezone.utc),
    },
    {
        "id": uuid.UUID("a6a6a6a6-6666-4444-8888-666666666666"),
        "user_id": USER_3,
        "restaurant_id": RESTAURANT_1,
        "menu_item_id": MENU_ITEM_2,
        "rating": 4,
        "caption": "Another great bowl of chicken ramen!",
        "photo_url": "https://example.com/ramen2.jpg",
        "created_at": datetime(2026, 10, 25, 19, 45, tzinfo=timezone.utc),
    },
    {
        "id": uuid.UUID("a7a7a7a7-7777-4444-8888-777777777777"),
        "user_id": USER_1,
        "restaurant_id": RESTAURANT_3,
        "menu_item_id": MENU_ITEM_3,
        "rating": 5,
        "caption": "Best dessert I've tried this month!",
        "photo_url": "https://example.com/dessert.jpg",
        "created_at": datetime(2026, 10, 26, 11, 20, tzinfo=timezone.utc),
    },
    {
        "id": uuid.UUID("a8a8a8a8-8888-4444-8888-888888888888"),
        "user_id": USER_2,
        "restaurant_id": RESTAURANT_1,
        "menu_item_id": None,
        "rating": 4,
        "caption": "Great food and friendly staff.",
        "photo_url": "https://example.com/great-food.jpg",
        "created_at": datetime(2026, 10, 26, 13, 0, tzinfo=timezone.utc),
    },
]
