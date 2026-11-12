import time

from django.core.management.base import BaseCommand, CommandError

from indexing.sync.service import (
    sync_all,
    sync_menu_items,
    sync_posts,
    sync_users,
)

ENTITY_SYNCERS = {
    "users": sync_users,
    "menu_items": sync_menu_items,
    "posts": sync_posts,
}


class Command(BaseCommand):
    help = "Synchronize Discovery indexes from source services using full snapshots."

    def add_arguments(self, parser):
        parser.add_argument(
            "--entity",
            choices=("all", "users", "menu_items", "posts"),
            default="all",
            dest="entity",
            help="Entity index to synchronize. Defaults to all.",
        )
        parser.add_argument(
            "--loop",
            action="store_true",
            dest="loop",
            default=False,
            help="Run repeatedly until interrupted.",
        )
        parser.add_argument(
            "--interval",
            type=int,
            default=300,
            dest="interval",
            help="Seconds between loop runs. Defaults to 300.",
        )

    def handle(self, *args, **options):
        entity = options["entity"]
        loop = options["loop"]
        interval = options["interval"]

        if interval < 1:
            raise CommandError("--interval must be greater than 0.")

        while True:
            try:
                results = self._run_sync(entity)
                self._write_results(results)
            except Exception as error:
                self.stderr.write(
                    self.style.ERROR(f"Sync failed: {error}")
                )
                if not loop:
                    raise

            if not loop:
                return

            time.sleep(interval)

    def _run_sync(self, entity):
        if entity == "all":
            return sync_all()

        return [ENTITY_SYNCERS[entity]()]

    def _write_results(self, results):
        self.stdout.write(self.style.SUCCESS("Index sync complete."))

        for result in results:
            self.stdout.write(
                f"{result.entity_type}: "
                f"seen={result.records_seen} "
                f"created={result.records_created} "
                f"updated={result.records_updated} "
                f"deleted={result.records_deleted}"
            )
