import requests
from django.conf import settings


class SourceFetchError(RuntimeError):
    """Raised when a source service returns an unusable payload."""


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


def _fetch_list(url):
    headers = {}

    if settings.INTERNAL_API_KEY:
        headers["X-Internal-Api-Key"] = settings.INTERNAL_API_KEY

    try:
        response = requests.get(
            url,
            headers=headers,
            timeout=settings.SYNC_REQUEST_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        payload = response.json()
    except requests.RequestException as error:
        raise SourceFetchError(f"Failed to fetch source data: {error}") from error
    except ValueError as error:
        raise SourceFetchError("Source response is not valid JSON.") from error

    return _extract_items(payload)


def fetch_users():
    return _fetch_list(settings.USERS_SYNC_URL)


def fetch_menu_items():
    return _fetch_list(settings.MENU_ITEMS_SYNC_URL)


def fetch_posts():
    return _fetch_list(settings.POSTS_SYNC_URL)
