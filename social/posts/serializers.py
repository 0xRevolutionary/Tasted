import json
from django.conf import settings
from urllib.parse import urlencode
from rest_framework import serializers
from .models import Post, Like, Comment
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from rest_framework.exceptions import APIException

class RestaurantServiceUnavailable(APIException):
    status_code = 503
    default_detail = "Restaurant validation is temporarily unavailable."
    default_code = "restaurant_service_unavailable"

class PostSerializer(serializers.ModelSerializer):

    likes_count = serializers.IntegerField(read_only=True)
    comments_count = serializers.IntegerField(read_only=True)
    is_liked = serializers.BooleanField(read_only=True)
    class Meta:
        model = Post
        fields = '__all__'
        read_only_fields = ['id', 'user_id', 'post_type', 'created_at', 'updated_at']

    def validate(self, attrs):
        request = self.context['request']

        if "rating" in attrs and request.user.role == Post.PostType.FOOD_BUSINESS:
            raise serializers.ValidationError({
                "rating": ["Restaurants can't rate themselves"]
            })
        if request.user.role == Post.PostType.FOOD_LOVER:
            rating = attrs.get("rating", getattr(self.instance, "rating", None))
            if rating is None:
                raise serializers.ValidationError({
                    "rating": ["A review requires a rating from 1 to 5."]
                })

        restaurant_id = attrs.get("restaurant_id", getattr(self.instance, "restaurant_id", None))
        if request.user.role == Post.PostType.FOOD_BUSINESS:
            base_url = settings.RESTAURANT_SERVICE_URL.rstrip('/')
            ownership_request = Request(
                url=f"{base_url}/api/restaurant/user/",
                headers={
                    "Authorization": request.headers.get("Authorization", ""),
                    "Accept": "application/json",
                },
                method="GET",
            )
            try:
                with urlopen(ownership_request, timeout=5) as response:
                    if response.status != 200:
                        raise RestaurantServiceUnavailable()
                    restaurants = json.loads(response.read().decode("utf-8"))
            except (URLError, OSError, ValueError) as exc:
                raise RestaurantServiceUnavailable() from exc
            if not isinstance(restaurants, list):
                raise RestaurantServiceUnavailable()
            if not restaurants:
                raise serializers.ValidationError({
                    "restaurant_id": ["You do not own this restaurants."]
                })
            if (
                len(restaurants) != 1
                or not isinstance(restaurants[0], dict)
                or not isinstance(restaurants[0].get("id"), str)
            ):
                raise RestaurantServiceUnavailable()
            if restaurants[0]["id"] != str(restaurant_id):
                raise serializers.ValidationError({
                    "restaurant_id": ["You can only publish posts for your own restaurant."]
                })
        menu_item_id = attrs.get("menu_item_id", getattr(self.instance, "menu_item_id", None))
        check_relationship = (
            self.instance is None
            or "restaurant_id" in attrs
            or "menu_item_id" in attrs
        )
        if menu_item_id is None or not check_relationship:
            return attrs
        base_url = settings.RESTAURANT_SERVICE_URL.rstrip('/')
        query = urlencode({'item_id': str(menu_item_id)})
        menue_request = Request(
            url=f"{base_url}/api/restaurant/menu/itemId/?{query}",
            headers={
                "Authorization": request.headers.get("Authorization", ""),
                "Accept": "application/json",
            },
            method="GET",
        )

        try:
            with urlopen(menue_request, timeout=5) as response:
                if response.status != 200:
                    raise RestaurantServiceUnavailable()
                menu_item = json.loads(response.read().decode("utf-8"))
        except HTTPError as exc:
            if exc.code == 404:
                raise serializers.ValidationError({"menu_item_id": ["Menue item not found."]}) from exc
            raise RestaurantServiceUnavailable() from exc
        except (URLError, OSError, ValueError) as exc:
            raise RestaurantServiceUnavailable() from exc
        if (
            not isinstance(menu_item, dict)
            or menu_item.get("id") != str(menu_item_id)
            or "restaurant_id" not in menu_item
        ):
            raise RestaurantServiceUnavailable()
        if str(menu_item["restaurant_id"]) != str(restaurant_id):
            raise serializers.ValidationError({
                "menu_item_id": ["Menue item does not belong to the specified restaurant."]
            })
        return attrs


    def validate_restaurant_id(self, value):
        request = self.context['request']
        base_url = settings.RESTAURANT_SERVICE_URL.rstrip('/')
        query = urlencode({'id': str(value)})

        restaurant_request = Request(
            url=f"{base_url}/api/restaurant/id/?{query}",
            headers={
                "Authorization": request.headers.get("Authorization", ""),
                "Accept": "application/json",
            },
            method="GET",
        )

        try:
            with urlopen(restaurant_request, timeout=5) as response:
                if response.status != 200:
                    raise RestaurantServiceUnavailable()

                restaurant = json.loads(response.read().decode("utf-8"))
        except HTTPError as exc:
            if exc.code == 404:
                raise serializers.ValidationError("Restaurant not found.") from exc
            raise RestaurantServiceUnavailable() from exc
        except (URLError, OSError, ValueError) as exc:
            raise RestaurantServiceUnavailable() from exc
        if (not isinstance(restaurant, dict) or restaurant.get("id") != str(value)):
            raise RestaurantServiceUnavailable()
        return value

class CommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = '__all__'
        read_only_fields = ['id', 'user_id', 'created_at', 'updated_at']

    def validate(self, attrs):
        if self.instance and 'post' in attrs:
            raise serializers.ValidationError({'post': ['Post cannot be changed after creation.']})
        return attrs

class LikeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Like
        fields = '__all__'
        read_only_fields = ['id', 'user_id', 'created_at']
