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
        fields='__all__'
        #fields= ["name","description","price","category","photo_url","available"]

class serialize_order(serializers.ModelSerializer):
    class Meta:
        model = OrderRequest
        fields=["status"]
        read_only_fields = ["status"]

class serialize_orders(serializers.ModelSerializer):
    class Meta:
        model = OrderRequest
        fields='__all__'