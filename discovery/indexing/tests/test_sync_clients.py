from unittest.mock import Mock, patch

import requests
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
    def test_fetch_users_treats_no_users_as_empty_snapshot(self, get):
        response = Mock()
        response.status_code = 400
        response.json.return_value = {"err": "no users found"}
        get.return_value = response

        self.assertEqual(fetch_users(), [])
        response.raise_for_status.assert_not_called()

    @patch("indexing.sync.clients.requests.get")
    def test_fetch_does_not_swallow_other_400_errors(self, get):
        response = Mock()
        response.status_code = 400
        response.json.return_value = {"err": "something else"}
        response.raise_for_status.side_effect = requests.HTTPError("bad request")
        get.return_value = response

        with self.assertRaises(SourceFetchError):
            fetch_users()

    @patch("indexing.sync.clients.requests.get")
    def test_fetch_follows_pagination_next_links(self, get):
        first_page = Mock()
        first_page.raise_for_status.return_value = None
        first_page.json.return_value = {
            "results": [{"id": "1"}],
            "next": "/users?page=2",
        }
        second_page = _mock_response(
            {"results": [{"id": "2"}], "next": None}
        )
        get.side_effect = [first_page, second_page]

        records = fetch_users()

        self.assertEqual(records, [{"id": "1"}, {"id": "2"}])
        self.assertEqual(
            [call.args[0] for call in get.call_args_list],
            [
                "http://users.test/api/getUsers",
                "http://users.test/users?page=2",
            ],
        )

    @patch("indexing.sync.clients.requests.get")
    def test_fetch_rejects_pagination_loops(self, get):
        looping_page = Mock()
        looping_page.raise_for_status.return_value = None
        looping_page.json.return_value = {
            "results": [{"id": "1"}],
            "next": "http://users.test/api/getUsers",
        }
        get.return_value = looping_page

        with self.assertRaises(SourceFetchError):
            fetch_users()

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
