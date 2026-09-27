from rest_framework import serializers
from .models import Avatar

class AvatarSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Avatar
        fields = ['user_id', 'avatar_pic', 'uploaded_at']
