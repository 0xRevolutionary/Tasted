from unittest.mock import Mock, patch

from django.test import SimpleTestCase, override_settings

from indexing.sync.clients import (
    SourceFetchError,
    fetch_menu_items,
    fetch_posts,
    fetch_users,
)


def _mock_response(payload):
    response = Mock()
    response.raise_for_status.return_value = None
    response.json.return_value = payload
    return response


@override_settings(
    USERS_SYNC_URL="http://users.test/api/getUsers",
    INTERNAL_API_KEY="secret-key",
    SYNC_REQUEST_TIMEOUT_SECONDS=3.0,
)
class SourceClientTests(SimpleTestCase):
    @patch("indexing.sync.clients.requests.get")
    def test_fetch_users_sends_internal_api_key(self, get):
        get.return_value = _mock_response([{"id": "1"}])

        records = fetch_users()

        self.assertEqual(records, [{"id": "1"}])
        get.assert_called_once_with(
            "http://users.test/api/getUsers",
            headers={"X-Internal-Api-Key": "secret-key"},
            timeout=3.0,
        )

    @override_settings(INTERNAL_API_KEY="")
    @patch("indexing.sync.clients.requests.get")
    def test_fetch_omits_internal_api_key_when_unset(self, get):
        get.return_value = _mock_response([{"id": "1"}])

        fetch_users()

        self.assertEqual(get.call_args.kwargs["headers"], {})

    @patch("indexing.sync.clients.requests.get")
    def test_fetch_accepts_items_results_and_data_wrappers(self, get):
        get.return_value = _mock_response({"results": [{"id": "1"}]})
        self.assertEqual(fetch_users(), [{"id": "1"}])

        get.return_value = _mock_response({"items": [{"id": "2"}]})
        self.assertEqual(fetch_menu_items(), [{"id": "2"}])

        get.return_value = _mock_response({"data": [{"id": "3"}]})
        self.assertEqual(fetch_posts(), [{"id": "3"}])

    @patch("indexing.sync.clients.requests.get")
    def test_fetch_rejects_unsupported_payload(self, get):
        get.return_value = _mock_response({"count": 0})

        with self.assertRaises(SourceFetchError):
            fetch_users()

    @patch("indexing.sync.clients.requests.get")
    def test_fetch_rejects_invalid_json(self, get):
        response = Mock()
        response.raise_for_status.return_value = None
        response.json.side_effect = ValueError("not json")
        get.return_value = response

        with self.assertRaises(SourceFetchError):
            fetch_users()
