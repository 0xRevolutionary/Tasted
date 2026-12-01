"""Seed deterministic users for manual testing of the Search page."""

import os
import uuid

from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from app.models import User

DEMO_USERS = (
    {
        "id": uuid.UUID("11111111-1111-4111-8111-111111111111"),
        "username": "tasted_lover_1",
        "email": "tasted_lover_1@tasted.test",
        "role": "food_lover",
        "bio": "Ramen hunter, weekend baker, and always looking for the next hidden gem.",
        "avatar_url": "https://i.pravatar.cc/150?img=11",
        "follower_count": 128,
        "cuisine": ["japanese", "italian", "moroccan"],
        "language": ["en", "fr"],
        "price_range": [1, 2, 3],
    },
    {
        "id": uuid.UUID("22222222-2222-4222-8222-222222222222"),
        "username": "tasted_lover_2",
        "email": "tasted_lover_2@tasted.test",
        "role": "food_lover",
        "bio": "Pastry person. I rate every dessert I meet.",
        "avatar_url": "https://i.pravatar.cc/150?img=25",
        "follower_count": 342,
        "cuisine": ["french", "desserts", "coffee"],
        "language": ["en", "ar"],
        "price_range": [2, 3],
    },
    {
        "id": uuid.UUID("33333333-3333-4333-8333-333333333333"),
        "username": "tasted_lover_3",
        "email": "tasted_lover_3@tasted.test",
        "role": "food_lover",
        "bio": "Street-food enthusiast documenting Casablanca one bite at a time.",
        "avatar_url": "https://i.pravatar.cc/150?img=32",
        "follower_count": 87,
        "cuisine": ["moroccan", "street food", "seafood"],
        "language": ["en", "fr", "ar"],
        "price_range": [1, 2],
    },
    {
        "id": uuid.UUID("44444444-4444-4444-8444-444444444444"),
        "username": "tasted_biz_1",
        "email": "tasted_biz_1@tasted.test",
        "role": "food_business",
        "bio": "Tasted Bistro — seasonal plates and a very serious burger.",
        "avatar_url": "https://i.pravatar.cc/150?img=45",
        "follower_count": 512,
        "cuisine": ["modern european", "burgers"],
        "language": ["en", "fr"],
        "price_range": [2, 3],
    },
    {
        "id": uuid.UUID("55555555-5555-4555-8555-555555555555"),
        "username": "tasted_biz_2",
        "email": "tasted_biz_2@tasted.test",
        "role": "food_business",
        "bio": "Atlas Ramen House — slow broth, handmade noodles, no shortcuts.",
        "avatar_url": "https://i.pravatar.cc/150?img=52",
        "follower_count": 764,
        "cuisine": ["japanese", "ramen"],
        "language": ["en", "ja"],
        "price_range": [2],
    },
    {
        "id": uuid.UUID("66666666-6666-4666-8666-666666666666"),
        "username": "tasted_biz_3",
        "email": "tasted_biz_3@tasted.test",
        "role": "food_business",
        "bio": "Casablanca Sweets — pastries, mint tea, and a rotating cake counter.",
        "avatar_url": "https://i.pravatar.cc/150?img=60",
        "follower_count": 433,
        "cuisine": ["pastry", "moroccan", "desserts"],
        "language": ["en", "fr", "ar"],
        "price_range": [1, 2],
    },
)


class Command(BaseCommand):
    help = "Create or update six deterministic users for Search testing."

    def add_arguments(self, parser):
        parser.add_argument(
            "--password",
            default=None,
            help="Password assigned to every demo user (or set DEMO_PASSWORD).",
        )

    def handle(self, *args, **options):
        password = options["password"] or os.environ.get("DEMO_PASSWORD")
        if not password:
            raise CommandError(
                "Provide --password or set the DEMO_PASSWORD environment variable."
            )

        for demo_user in DEMO_USERS:
            user, created = User.objects.update_or_create(
                id=demo_user["id"],
                defaults={
                    "username": demo_user["username"],
                    "email": demo_user["email"],
                    "role": demo_user["role"],
                    "bio": demo_user["bio"],
                    "avatar_url": demo_user["avatar_url"],
                    "follower_count": demo_user["follower_count"],
                    "cuisine": demo_user["cuisine"],
                    "language": demo_user["language"],
                    "price_range": demo_user["price_range"],
                    "last_seen": timezone.now(),
                    "is_active": True,
                },
            )
            user.set_password(password)
            user.save(update_fields=["password"])

            state = "created" if created else "updated"
            self.stdout.write(
                self.style.SUCCESS(
                    f"{state}: {user.username} ({user.role}) id={user.id}"
                )
            )

        self.stdout.write(
            self.style.SUCCESS(f"Seeded {len(DEMO_USERS)} users.")
        )
