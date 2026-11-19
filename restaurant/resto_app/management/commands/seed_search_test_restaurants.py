"""Seed restaurants and menu items for manual testing of the Search page."""

import json
import uuid
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from resto_app.models import MenuItems, Restaurant

USERS_URL = "http://user-management:8000/api/user/getUsers"

DEMO_RESTAURANTS = (
    {
        "id": uuid.UUID("77777777-7777-4777-8777-777777777777"),
        "business_username": "tasted_biz_1",
        "name": "Tasted Bistro",
        "slug": "tasted-bistro",
        "description": "A neighbourhood bistro serving seasonal plates and a very serious burger.",
        "address": "12 Boulevard Mohammed V",
        "city": "Casablanca",
        "country": "Morocco",
        "latitude": "33.59",
        "longitude": "-7.61",
        "timezone": "Africa/Casablanca",
        "price_range": "$$",
        "phone": "+212600000001",
        "email": "hello@tasted-bistro.test",
        "current_status": "open",
        "menu_items": (
            {
                "name": "Classic Cheeseburger",
                "description": "Beef patty, aged cheddar, pickles, and house sauce.",
                "price": "12.5000",
                "category": "mains",
                "photo_url": "https://picsum.photos/seed/tasted-cheeseburger/800/800",
            },
            {
                "name": "Truffle Fries",
                "description": "Crispy fries, parmesan, and truffle oil.",
                "price": "6.0000",
                "category": "sides",
                "photo_url": "https://picsum.photos/seed/tasted-truffle-fries/800/800",
            },
            {
                "name": "Grilled Salmon",
                "description": "Charred salmon with lemon butter and seasonal vegetables.",
                "price": "18.0000",
                "category": "mains",
                "photo_url": "https://picsum.photos/seed/tasted-salmon/800/800",
            },
            {
                "name": "Caesar Salad",
                "description": "Romaine, parmesan, croutons, and a creamy Caesar dressing.",
                "price": "9.0000",
                "category": "starters",
                "photo_url": "https://picsum.photos/seed/tasted-caesar/800/800",
            },
            {
                "name": "Chocolate Fondant",
                "description": "Warm chocolate cake with a molten centre.",
                "price": "7.5000",
                "category": "desserts",
                "photo_url": "https://picsum.photos/seed/tasted-fondant/800/800",
            },
        ),
    },
    {
        "id": uuid.UUID("88888888-8888-4888-8888-888888888888"),
        "business_username": "tasted_biz_2",
        "name": "Atlas Ramen House",
        "slug": "atlas-ramen-house",
        "description": "Slow broth, handmade noodles, and toppings worth the queue.",
        "address": "48 Rue des Gourmets",
        "city": "Rabat",
        "country": "Morocco",
        "latitude": "34.02",
        "longitude": "-6.84",
        "timezone": "Africa/Casablanca",
        "price_range": "$$",
        "phone": "+212600000002",
        "email": "hello@atlas-ramen.test",
        "current_status": "open",
        "menu_items": (
            {
                "name": "Spicy Miso Ramen",
                "description": "Rich miso broth, chilli oil, pork, and a soft egg.",
                "price": "14.0000",
                "category": "ramen",
                "photo_url": "https://picsum.photos/seed/tasted-miso-ramen/800/800",
            },
            {
                "name": "Shoyu Ramen",
                "description": "Clear soy broth with chicken, noodles, and spring onions.",
                "price": "13.0000",
                "category": "ramen",
                "photo_url": "https://picsum.photos/seed/tasted-shoyu-ramen/800/800",
            },
            {
                "name": "Pork Gyoza",
                "description": "Pan-fried dumplings with a soy dipping sauce.",
                "price": "6.5000",
                "category": "starters",
                "photo_url": "https://picsum.photos/seed/tasted-gyoza/800/800",
            },
            {
                "name": "Chicken Karaage",
                "description": "Crispy marinated chicken with yuzu mayonnaise.",
                "price": "7.0000",
                "category": "starters",
                "photo_url": "https://picsum.photos/seed/tasted-karaage/800/800",
            },
            {
                "name": "Matcha Latte",
                "description": "Ceremonial matcha with steamed milk over ice.",
                "price": "5.0000",
                "category": "drinks",
                "photo_url": "https://picsum.photos/seed/tasted-matcha/800/800",
            },
        ),
    },
    {
        "id": uuid.UUID("99999999-9999-4999-8999-999999999999"),
        "business_username": "tasted_biz_3",
        "name": "Casablanca Sweets",
        "slug": "casablanca-sweets",
        "description": "Pastries, mint tea, and a rotating cake counter.",
        "address": "5 Rue des Pâtissiers",
        "city": "Casablanca",
        "country": "Morocco",
        "latitude": "33.58",
        "longitude": "-7.63",
        "timezone": "Africa/Casablanca",
        "price_range": "$",
        "phone": "+212600000003",
        "email": "hello@casablanca-sweets.test",
        "current_status": "open",
        "menu_items": (
            {
                "name": "Pistachio Baklava",
                "description": "Layered filo, pistachio, and orange blossom syrup.",
                "price": "5.0000",
                "category": "pastry",
                "photo_url": "https://picsum.photos/seed/tasted-baklava/800/800",
            },
            {
                "name": "Chocolate Cake",
                "description": "Dark chocolate sponge with ganache and sea salt.",
                "price": "6.0000",
                "category": "cake",
                "photo_url": "https://picsum.photos/seed/tasted-chocolate-cake/800/800",
            },
            {
                "name": "Almond Croissant",
                "description": "Buttery croissant filled with almond cream.",
                "price": "4.0000",
                "category": "pastry",
                "photo_url": "https://picsum.photos/seed/tasted-croissant/800/800",
            },
            {
                "name": "Mint Tea",
                "description": "Traditional Moroccan mint tea served with sugar.",
                "price": "2.5000",
                "category": "drinks",
                "photo_url": "https://picsum.photos/seed/tasted-mint-tea/800/800",
            },
            {
                "name": "Date Cookies",
                "description": "Soft cookies filled with date paste and sesame.",
                "price": "3.5000",
                "category": "cookies",
                "photo_url": "https://picsum.photos/seed/tasted-date-cookies/800/800",
            },
        ),
    },
)


def _fetch_users():
    request = Request(
        USERS_URL,
        headers={
            "Accept": "application/json",
            "X-Internal-Api-Key": settings.INTERNAL_API_KEY or "",
        },
        method="GET",
    )

    try:
        with urlopen(request, timeout=10) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except (HTTPError, URLError, OSError, ValueError) as error:
        raise CommandError(f"Could not fetch users: {error}") from error

    if not isinstance(payload, list):
        raise CommandError("Users endpoint did not return a list.")

    return {user.get("username"): user for user in payload if isinstance(user, dict)}


class Command(BaseCommand):
    help = "Create or update three restaurants with five menu items each."

    def handle(self, *args, **options):
        users = _fetch_users()
        restaurants_created = 0
        menu_items_created = 0
        menu_items_updated = 0

        for configuration in DEMO_RESTAURANTS:
            business_user = users.get(configuration["business_username"])

            if business_user is None:
                raise CommandError(
                    f"Missing {configuration['business_username']}. "
                    "Run seed_search_test_users first."
                )

            defaults = {
                "business_user_id": business_user["id"],
                "name": configuration["name"],
                "slug": configuration["slug"],
                "description": configuration["description"],
                "address": configuration["address"],
                "city": configuration["city"],
                "country": configuration["country"],
                "latitude": configuration["latitude"],
                "longitude": configuration["longitude"],
                "timezone": configuration["timezone"],
                "price_range": configuration["price_range"],
                "phone": configuration["phone"],
                "email": configuration["email"],
                "current_status": configuration["current_status"],
            }

            restaurant, created = Restaurant.objects.update_or_create(
                id=configuration["id"],
                defaults=defaults,
            )
            restaurants_created += int(created)

            for item in configuration["menu_items"]:
                _, item_created = MenuItems.objects.update_or_create(
                    restaurant_id=restaurant.id,
                    name=item["name"],
                    defaults={
                        "description": item["description"],
                        "price": item["price"],
                        "category": item["category"],
                        "photo_url": item["photo_url"],
                        "available": True,
                    },
                )
                if item_created:
                    menu_items_created += 1
                else:
                    menu_items_updated += 1

            self.stdout.write(
                self.style.SUCCESS(
                    f"{'created' if created else 'updated'}: {restaurant.name} "
                    f"({len(configuration['menu_items'])} menu items) id={restaurant.id}"
                )
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Restaurants created: {restaurants_created}; "
                f"menu items created: {menu_items_created}; "
                f"menu items updated: {menu_items_updated}."
            )
        )
