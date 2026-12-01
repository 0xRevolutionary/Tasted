from urllib.parse import urlsplit, urlunsplit

from rest_framework.pagination import PageNumberPagination


def _relative_link(link):
    if link is None:
        return None
    parts = urlsplit(link)
    return urlunsplit(("", "", parts.path, parts.query, ""))


class RelativePageNumberPagination(PageNumberPagination):
    def get_next_link(self):
        return _relative_link(super().get_next_link())

    def get_previous_link(self):
        return _relative_link(super().get_previous_link())


class PostPagination(RelativePageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 100
