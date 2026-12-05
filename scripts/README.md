# Demo content seeding

`seed_demo_content.py` fills a running Tasted instance with a small, believable
community:

- 10 food lovers and 5 restaurant accounts, each with a profile and avatar
- 5 restaurants with 30 menu items in total (Casablanca, Rabat, Marrakech, Tangier)
- 55 posts with real dish photography, ratings and captions
- comments, likes and a follow graph between everyone
- timestamps spread across the last ~3 weeks so the feed looks lived-in

The food photos come from Delish's
[30 lunch ideas for teens](https://www.delish.com/cooking/recipe-ideas/g61817909/lunch-ideas-for-teens/)
article. Originals are downloaded once, centre-cropped to 1080×1080 and kept in
`scripts/demo_assets/food/`. Portraits come from pravatar.cc and live in
`scripts/demo_assets/avatars/`.

## Usage

```bash
pip install requests pillow

# Seed the local stack (nginx on https://localhost:8443)
python3 scripts/seed_demo_content.py

# Re-running is safe: users are logged in, restaurants/menus/posts are matched,
# and likes/follows are idempotent.
```

All demo accounts use the password printed at the end of the run (by default
`TastedDemo2026!`) and log in with `<username>@tasted.demo`. For example:

| account | email | role |
| --- | --- | --- |
| `amira.eats` | `amira.eats@tasted.demo` | food lover |
| `youssef.bites` | `youssef.bites@tasted.demo` | food lover |
| `nonnas.table` | `nonnas.table@tasted.demo` | restaurant |
| `smash.stack` | `smash.stack@tasted.demo` | restaurant |

## Timestamps

After seeding, the script backdates posts, comments, likes and `last_seen`
values by running `psql` inside the compose `db` container. If the app is
running on a different Docker daemon, point it at that Postgres directly:

```bash
python3 scripts/seed_demo_content.py \
  --db-host 172.30.0.4 --db-password "$POSTGRES_PASSWORD"
```

Use `--no-backdate` to keep the API-generated timestamps, and `--skip-download`
to reuse the local image cache without touching the network.
