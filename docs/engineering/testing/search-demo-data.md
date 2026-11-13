# Search Demo Data

Deterministic test data for manual Search-page verification.

## Dataset

| Entity      | Count | Details                           |
| ----------- | ----- | --------------------------------- |
| Users       | 6     | 3 `food_lover`, 3 `food_business` |
| Restaurants | 3     | One per food-business user        |
| Menu items  | 15    | 5 per restaurant                  |
| Posts       | 60    | 10 per user                       |

### Demo users

All demo users use the same password:

```text
TastedTest123!
```

| Username         | Role            | Email                        |
| ---------------- | --------------- | ---------------------------- |
| `tasted_lover_1` | `food_lover`    | `tasted_lover_1@tasted.test` |
| `tasted_lover_2` | `food_lover`    | `tasted_lover_2@tasted.test` |
| `tasted_lover_3` | `food_lover`    | `tasted_lover_3@tasted.test` |
| `tasted_biz_1`   | `food_business` | `tasted_biz_1@tasted.test`   |
| `tasted_biz_2`   | `food_business` | `tasted_biz_2@tasted.test`   |
| `tasted_biz_3`   | `food_business` | `tasted_biz_3@tasted.test`   |

### Restaurants and menu items

| Restaurant        | Menu items                                                                           |
| ----------------- | ------------------------------------------------------------------------------------ |
| Tasted Bistro     | Classic Cheeseburger, Truffle Fries, Grilled Salmon, Caesar Salad, Chocolate Fondant |
| Atlas Ramen House | Spicy Miso Ramen, Shoyu Ramen, Pork Gyoza, Chicken Karaage, Matcha Latte             |
| Casablanca Sweets | Pistachio Baklava, Chocolate Cake, Almond Croissant, Mint Tea, Date Cookies          |

Each food-business user publishes 10 posts for their own restaurant. Each food
lover publishes 10 posts rotating across the three restaurants.

## Commands

The commands are idempotent. Re-running them updates the same records rather than
creating duplicates.

```bash
docker compose build user-management social-service
docker compose up -d

./scripts/seed_search_demo_data.sh
```

Or run them individually:

```bash
docker compose exec -T user-management python manage.py seed_search_test_users
docker compose exec -T resto-management python manage.py seed_search_test_restaurants
docker compose exec -T social-service python manage.py seed_search_test_posts
docker compose exec -T discovery-service python manage.py sync_indexes --entity all
```

The final sync is required because Discovery serves search results from its own
indexed documents, not directly from the source-service databases.

## Expected search counts

After indexing:

```text
q=tasted, type=users      → 6 users
q=tasted, type=posts      → 60 posts
q=ramen,  type=all        → posts, users, and menu items containing "ramen"
```

Suggested manual checks:

- `type=users` shows all six demo users.
- `type=posts` supports sorting and pagination (60 posts, 15 per page).
- The All view previews 5 posts, 5 users, and 5 menu items where available.
- Section headers show `Showing X of Y results`, where `X` is the number of
  rendered cards and `Y` is the total number of matching records.

## Notes

- Post images point at `picsum.photos`; the cards fall back to an image placeholder
  when the browser cannot load them.
- Demo records are ordinary source-service records. Delete them directly in the
  relevant service databases if a clean slate is needed.
