#!/usr/bin/env bash
#
# Populate the local development stack with deterministic Search test data:
#   6 users (3 food lovers, 3 food businesses)
#   3 restaurants
#   15 menu items (5 per restaurant)
#   24 posts (4 per user)
#
# The user-management and social-service images must include the seed commands.
# Rebuild them after pulling this branch:
#
#   docker compose build user-management social-service
#   docker compose up -d
#
set -euo pipefail

docker compose exec -T user-management python manage.py seed_search_test_users
docker compose exec -T resto-management python manage.py seed_search_test_restaurants
docker compose exec -T social-service python manage.py seed_search_test_posts
docker compose exec -T discovery-service python manage.py sync_indexes --entity all

echo
echo "Presentation demo data is ready."
echo "Password for all demo users: TastedDemo123!"
