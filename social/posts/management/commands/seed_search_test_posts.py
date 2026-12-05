"""Seed four presentation posts per demo user for clean screenshots."""

import json
import uuid
from datetime import timedelta
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from posts.models import Post

USERS_URL = "http://user-management:8000/api/user/getUsers"
RESTAURANTS_URL = "http://resto-management:9000/api/restaurant/s/"
MENU_ITEMS_URL = "http://resto-management:9000/api/restaurant/internal/menu-items"

DEMO_USERNAMES = (
    "maya_eats",
    "salma_sweets",
    "adam_bites",
    "karim_bistro",
    "omar_atlas",
    "yasmine_sweets",
)

DEMO_RESTAURANT_NAMES = (
    "Tasted Bistro",
    "Atlas Ramen House",
    "Casablanca Sweets",
)

FOOD_LOVER_CAPTIONS = (
    "The {menu} at {restaurant} is the reason I keep coming back.",
    "A quiet lunch, a bowl of {menu}, and a very happy food lover.",
    "If you are near {restaurant}, order the {menu}. Thank me later.",
    "First visit to {restaurant}, first order: {menu}. Already planning the next one.",
    "The {menu} at {restaurant}: simple, fresh, and exactly right.",
    "Weekend plan: {menu} at {restaurant}. Bring an appetite.",
    "The {menu} at {restaurant} is my new comfort order.",
    "Lunch at {restaurant}: {menu}, a window seat, and no regrets.",
    "My {menu} review: crisp edges, generous portion, and a great sauce.",
    "Tasted {menu} at {restaurant}: rich, comforting, and worth the trip.",
)

FOOD_BUSINESS_CAPTIONS = (
    "New on the menu at {restaurant}: {menu}. Come try it this week.",
    "Behind the pass at {restaurant}: today's {menu}, made fresh.",
    "Chef's pick at {restaurant}: {menu}, available all weekend.",
    "The {menu} is back at {restaurant}. We missed it too.",
    "Fresh batch of {menu} ready at {restaurant}.",
    "A closer look at the {menu} we are serving at {restaurant}.",
    "This week at {restaurant}: {menu} with a new house sauce.",
    "Meet the {menu}: one of our favourite plates at {restaurant}.",
    "Come for the {menu}, stay for the atmosphere at {restaurant}.",
    "Our {menu} is made from scratch every morning at {restaurant}.",
)


def _fetch_json(url):
    request = Request(
        url,
        headers={
            "Accept": "application/json",
            "X-Internal-Api-Key": settings.INTERNAL_API_KEY or "",
        },
        method="GET",
    )

    try:
        with urlopen(request, timeout=10) as response:
            return json.loads(response.read().decode("utf-8"))
    except (HTTPError, URLError, OSError, ValueError) as error:
        raise CommandError(f"Could not fetch {url}: {error}") from error


def _fetch_users():
    payload = _fetch_json(USERS_URL)
    if not isinstance(payload, list):
        raise CommandError("Users endpoint did not return a list.")

    users = {
        user["username"]: user
        for user in payload
        if isinstance(user, dict) and user.get("username") in DEMO_USERNAMES
    }

    missing = [username for username in DEMO_USERNAMES if username not in users]
    if missing:
        raise CommandError(
            f"Missing demo users: {missing}. Run seed_search_test_users first."
        )

    return users


def _fetch_restaurants():
    payload = _fetch_json(RESTAURANTS_URL)
    if not isinstance(payload, list):
        raise CommandError("Restaurants endpoint did not return a list.")

    restaurants = [
        restaurant
        for restaurant in payload
        if isinstance(restaurant, dict)
        and restaurant.get("name") in DEMO_RESTAURANT_NAMES
    ]
    if len(restaurants) < len(DEMO_RESTAURANT_NAMES):
        raise CommandError(
            "Expected three demo restaurants. Run seed_search_test_restaurants first."
        )

    return restaurants


def _fetch_menu_items():
    payload = _fetch_json(MENU_ITEMS_URL)
    if not isinstance(payload, list):
        raise CommandError("Menu items endpoint did not return a list.")

    by_restaurant = {}
    for item in payload:
        if not isinstance(item, dict):
            continue
        restaurant_id = str(item.get("restaurant_id"))
        by_restaurant.setdefault(restaurant_id, []).append(item)

    return by_restaurant


class Command(BaseCommand):
    help = "Create or update four presentation posts per demo user."

    def handle(self, *args, **options):
        users = _fetch_users()
        restaurants = _fetch_restaurants()
        menu_items_by_restaurant = _fetch_menu_items()

        restaurants_by_business = {
            str(restaurant["business_user_id"]): restaurant for restaurant in restaurants
        }

        created_posts = 0
        updated_posts = 0
        now = timezone.now()

        for user_index, username in enumerate(DEMO_USERNAMES):
            user = users[username]
            is_business = user["role"] == Post.PostType.FOOD_BUSINESS

            if is_business:
                restaurant = restaurants_by_business.get(str(user["id"]))
                if restaurant is None:
                    raise CommandError(
                        f"No restaurant found for {username}. "
                        "Run seed_search_test_restaurants first."
                    )
                user_restaurants = [restaurant]
            else:
                user_restaurants = restaurants

            for post_index in range(4):
                restaurant = user_restaurants[post_index % len(user_restaurants)]
                restaurant_id = str(restaurant["id"])
                menu_items = menu_items_by_restaurant.get(restaurant_id, [])

                if not menu_items:
                    raise CommandError(
                        f"No menu items found for {restaurant['name']}."
                    )

                menu_item = menu_items[post_index % len(menu_items)]
                captions = (
                    FOOD_BUSINESS_CAPTIONS if is_business else FOOD_LOVER_CAPTIONS
                )
                caption = captions[post_index].format(
                    restaurant=restaurant["name"],
                    menu=menu_item["name"],
                )
                post_id = uuid.uuid5(
                    uuid.NAMESPACE_URL,
                    f"tasted-demo-post:{username}:{post_index}",
                )
                published_at = now - timedelta(hours=user_index + post_index * len(DEMO_USERNAMES))

                _, created = Post.objects.update_or_create(
                    id=post_id,
                    defaults={
                        "user_id": user["id"],
                        "post_type": user["role"],
                        "restaurant_id": restaurant["id"],
                        "menu_item_id": menu_item["id"],
                        "rating": None if is_business else 4 + (post_index % 2),
                        "caption": caption,
                        "photo_url": menu_item["photo_url"],
                    },
                )
                Post.objects.filter(id=post_id).update(created_at=published_at)

                if created:
                    created_posts += 1
                else:
                    updated_posts += 1

            self.stdout.write(
                self.style.SUCCESS(
                    f"{username}: 4 posts ({'business' if is_business else 'lover'})"
                )
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Posts created: {created_posts}; posts updated: {updated_posts}."
            )
        )
