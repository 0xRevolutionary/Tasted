from rest_framework import serializers
from .models import Restaurant

class serialize_resto_user(serializers.ModelSerializer):
	class Meta:
		model = Restaurant
		fields = ["name","address","city","email","opening_hours"]
		
