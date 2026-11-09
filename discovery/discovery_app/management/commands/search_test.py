from django.core.management.base import BaseCommand

from discovery_app.indexing.indexing import index_post
from discovery_app.sample_data import FAKE_POSTS
from discovery_app.search.search import search_posts


class Command(BaseCommand):
    help = "Test the Discovery indexing and search prototype"

    def handle(self, *args, **options):
        # Index our sample post.
        document, created = index_post(FAKE_POSTS[0])

        action = "Created" if created else "Updated"
        self.stdout.write(f"{action} document: {document.caption}")

        # Search for the post.
        results = search_posts("ramen")

        self.stdout.write(f'Search for "ramen": {results.count()} result(s)')

        for result in results:
            self.stdout.write(f"- {result.caption} | Rating: {result.rating}")
