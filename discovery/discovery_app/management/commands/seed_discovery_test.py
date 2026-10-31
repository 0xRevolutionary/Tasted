from django.core.management.base import BaseCommand, CommandError

from discovery_app.indexing.indexing import index_post
from discovery_app.models import DiscoveryDocument
from discovery_app.sample_data import FAKE_POSTS


class Command(BaseCommand):
    help = "Seed and verify the Discovery database with fake posts"

    def handle(self, *args, **options):
        created_count = 0
        updated_count = 0

        for post in FAKE_POSTS:
            document, created = index_post(post)

            if created:
                created_count += 1
            else:
                updated_count += 1

        source_ids = [post["id"] for post in FAKE_POSTS]

        seeded_documents = DiscoveryDocument.objects.filter(source_id__in=source_ids)

        actual_count = seeded_documents.count()
        expected_count = len(FAKE_POSTS)

        if actual_count != expected_count:
            raise CommandError(
                f"Seed verification failed: expected {expected_count} "
                f"documents, found {actual_count}."
            )

        self.stdout.write(self.style.SUCCESS("Seeding and verification successful."))

        self.stdout.write(f"Processed: {expected_count}")
        self.stdout.write(f"Created: {created_count}")
        self.stdout.write(f"Updated: {updated_count}")
        self.stdout.write(f"Verified documents: {actual_count}")
