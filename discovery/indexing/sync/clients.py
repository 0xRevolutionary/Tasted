from urllib.parse import urljoin

import requests
from django.conf import settings


class SourceFetchError(RuntimeError):
    """Raised when a source service returns an unusable payload."""


def _get_headers():
    headers = {}

    if settings.INTERNAL_API_KEY:
        headers["X-Internal-Api-Key"] = settings.INTERNAL_API_KEY

    return headers


def _extract_items(payload):
    if isinstance(payload, list):
        return payload

    if isinstance(payload, dict):
        for key in ("items", "results", "data"):
            items = payload.get(key)

            if isinstance(items, list):
                return items

    raise SourceFetchError(
        "Source response must be a list or contain an items/results/data list."
    )


def _get_next_url(payload):
    if isinstance(payload, dict):
        return payload.get("next")

    return None


def _request_json(url, empty_error=None):
    try:
        response = requests.get(
            url,
            headers=_get_headers(),
            timeout=settings.SYNC_REQUEST_TIMEOUT_SECONDS,
        )

        # The users endpoint reports an empty table as a 400 with an explicit
        # payload instead of returning an empty list. Treat that specific
        # response as an empty snapshot so a fresh install can still sync.
        if empty_error and response.status_code == 400:
            try:
                payload = response.json()
            except ValueError:
                payload = None

            if isinstance(payload, dict) and payload.get("err") == empty_error:
                return []

        response.raise_for_status()
        return response.json()
    except requests.RequestException as error:
        raise SourceFetchError(f"Failed to fetch source data: {error}") from error
    except ValueError as error:
        raise SourceFetchError("Source response is not valid JSON.") from error


def _fetch_list(url, empty_error=None):
    """
    Fetch every record from a source list endpoint.

    Supports plain lists as well as wrapped and paginated responses so a full
    snapshot is never truncated to the first page.
    """

    payload = _request_json(url, empty_error=empty_error)
    records = list(_extract_items(payload))
    next_url = _get_next_url(payload)
    visited_urls = {url}

    while next_url:
        next_url = urljoin(url, next_url)

        if next_url in visited_urls:
            raise SourceFetchError(
                "Source pagination returned an already visited page."
            )

        visited_urls.add(next_url)
        payload = _request_json(next_url, empty_error=empty_error)
        records.extend(_extract_items(payload))
        next_url = _get_next_url(payload)

    return records


def fetch_users():
    return _fetch_list(settings.USERS_SYNC_URL, empty_error="no users found")


def fetch_restaurant_names():
    """
    Fetch the current restaurant snapshot as a ``restaurant_id -> name`` map.

    Restaurants are not stored as their own Discovery index. Post sync uses this
    map to denormalise the restaurant name onto post documents.
    """

    names = {}

    for restaurant in _fetch_list(settings.RESTAURANTS_SYNC_URL):
        source_id = restaurant.get("source_id") or restaurant.get("id")

        if source_id is None:
            raise SourceFetchError(
                "Restaurant data must include 'source_id' or 'id'."
            )

        names[str(source_id)] = (restaurant.get("name") or "").strip()

    return names


def fetch_menu_items():
    return _fetch_list(settings.MENU_ITEMS_SYNC_URL)


def fetch_posts():
    return _fetch_list(settings.POSTS_SYNC_URL)
