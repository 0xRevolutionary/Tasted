import uuid
from datetime import datetime, timezone

FAKE_POST = {
    "id": uuid.UUID("a1a1a1a1-1111-4444-8888-111111111111"),
    "user_id": uuid.UUID("b2b2b2b2-2222-4444-8888-222222222222"),
    "restaurant_id": uuid.UUID("c3c3c3c3-3333-4444-8888-333333333333"),
    "menu_item_id": None,
    "rating": 5,
    "caption": "Amazing homemade chicken ramen!",
    "photo_url": "https://example.com/chicken-ramen.jpg",
    "created_at": datetime(2026, 10, 20, 12, 0, tzinfo=timezone.utc),
}
