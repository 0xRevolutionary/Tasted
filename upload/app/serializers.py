from rest_framework import serializers
from .models import Avatar, PostImage

class AvatarSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Avatar
        fields = ['user_id', 'avatar_pic', 'uploaded_at']

class PostImageSerializer(serializers.ModelSerializer):
    class Meta:
        model  = PostImage
        fields = ['id', 'user_id', 'image', 'uploaded_at']
        read_only_fields = ['id', 'user_id', 'uploaded_at']

    def validate_image(self, value):
        max_size = 5 * 1024 * 1024  # 5MB
        if value.size > max_size:
            raise serializers.ValidationError("Image size should not exceed 5MB.")
        return value