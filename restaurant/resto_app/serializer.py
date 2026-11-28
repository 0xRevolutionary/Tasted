from decimal import Decimal

from rest_framework import serializers
from .models import *

class serialize_resto_user(serializers.ModelSerializer):
	class Meta:
		model = Restaurant
		fields = ["name", "address", "city", "email", "opening_hours", "slug", "description", "country", "latitude", "longitude", "timezone", "price_range", "phone"]

class getresto_serializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields= '__all__'

class serializer_update_resto(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields= '__all__'

class serialize_items(serializers.ModelSerializer):
    class Meta:
        model = MenuItems
        #fields='__all__'
        fields= ["id","restaurant_id","name","description","price","category","photo_url","created_at", "updated_at"]
        extra_kwargs = {"price": {"min_value": Decimal("0")}}

class serialize_order(serializers.ModelSerializer):
    class Meta:
        model = OrderRequest
        fields=["status"]
        read_only_fields = ["status"]

class serialize_orders(serializers.ModelSerializer):
    class Meta:
        model = OrderRequest
        fields='__all__'

class serialize_order_detail(serializers.ModelSerializer):
    menu_item_name = serializers.SerializerMethodField()
    resto_name = serializers.SerializerMethodField()

    class Meta:
        model = OrderRequest
        fields = ["id", "user_id", "menu_item_id", "resto_id", "status",
                  "created_at", "updated_at", "menu_item_name", "resto_name"]

    def get_menu_item_name(self, order):
        item = MenuItems.objects.filter(id=order.menu_item_id).first()
        return item.name if item else None

    def get_resto_name(self, order):
        resto = Restaurant.objects.filter(id=order.resto_id).first()
        return resto.name if resto else None
