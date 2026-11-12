from io import StringIO
from unittest.mock import Mock, patch

from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import SimpleTestCase

from indexing.management.commands.sync_indexes import ENTITY_SYNCERS
from indexing.sync.service import SyncResult


class SyncIndexesCommandTests(SimpleTestCase):
    def test_entity_argument_syncs_single_entity(self):
        sync_users = Mock(return_value=SyncResult("users", 3, 1, 1, 1))
        stdout = StringIO()

        with patch.dict(ENTITY_SYNCERS, {"users": sync_users}):
            call_command(
                "sync_indexes",
                "--entity",
                "users",
                stdout=stdout,
            )

        sync_users.assert_called_once_with()
        self.assertIn(
            "users: seen=3 created=1 updated=1 deleted=1",
            stdout.getvalue(),
        )

    @patch("indexing.management.commands.sync_indexes.sync_all")
    def test_default_entity_syncs_everything(self, sync_all):
        sync_all.return_value = [SyncResult("users", 0, 0, 0, 0)]

        call_command("sync_indexes", stdout=StringIO())

        sync_all.assert_called_once_with()

    def test_rejects_non_positive_interval(self):
        with self.assertRaises(CommandError):
            call_command(
                "sync_indexes",
                "--entity",
                "users",
                "--interval",
                "0",
                stdout=StringIO(),
            )
