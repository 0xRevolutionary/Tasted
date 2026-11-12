from rest_framework import serializers


class PostSearchResultSerializer(serializers.Serializer):
    id = serializers.UUIDField(source="source_id")
    user_id = serializers.UUIDField()
    restaurant_id = serializers.UUIDField()
    menu_item_id = serializers.UUIDField(allow_null=True)
    caption = serializers.CharField()
    photo_url = serializers.URLField()
    rating = serializers.IntegerField(allow_null=True)
    author_name = serializers.CharField(allow_blank=True)
    author_avatar_url = serializers.CharField(allow_blank=True)
    restaurant_name = serializers.CharField(allow_blank=True)
    menu_item_name = serializers.CharField(allow_blank=True)
    published_at = serializers.DateTimeField()


class UserSearchResultSerializer(serializers.Serializer):
    id = serializers.UUIDField(source="source_id")
    username = serializers.CharField(allow_blank=True)
    bio = serializers.CharField(allow_blank=True)
    avatar_url = serializers.CharField(allow_blank=True)
    follower_count = serializers.IntegerField()
    role = serializers.CharField(allow_blank=True)
    cuisine_preferences = serializers.ListField(
        child=serializers.CharField(),
    )
    language_preferences = serializers.ListField(
        child=serializers.CharField(),
    )
    price_range_preferences = serializers.ListField(
        child=serializers.IntegerField(),
    )


class MenuItemSearchResultSerializer(serializers.Serializer):
    id = serializers.UUIDField(source="source_id")
    restaurant_id = serializers.UUIDField(allow_null=True)
    name = serializers.CharField(allow_blank=True)
    description = serializers.CharField(allow_blank=True)
    category = serializers.CharField(allow_blank=True)
    photo_url = serializers.CharField(allow_blank=True)
    price = serializers.DecimalField(
        max_digits=10,
        decimal_places=4,
        allow_null=True,
    )
    is_active = serializers.BooleanField()


class PaginationSerializer(serializers.Serializer):
    page = serializers.IntegerField()
    page_size = serializers.IntegerField()
    total_items = serializers.IntegerField()
    total_pages = serializers.IntegerField()
    has_next = serializers.BooleanField()
    has_previous = serializers.BooleanField()
