from rest_framework import serializers
from .models import Post, Like, Comment
from django.conf import settings
from urllib.parse import urlparse


class PostSerializer(serializers.ModelSerializer):
    class Meta:
        model = Post
        fields = '__all__'
        read_only_fields = ['id', 'user_id', 'post_type', 'created_at', 'updated_at']

    def validate(self, attrs):
        role = self.context['request'].user.role
        if 'rating' in attrs and role == Post.PostType.FOOD_BUSINESS:
            serializers.ValidationError({"rating": "Restaurants ca't rate themselves"})
            # still don't know what ot do here mabe raise error
        return attrs

    # def validate_photo_url(self, value):
    #         host = urlparse(value).hostname
    #         if host not in settings.ALLOWED_MEDIA_HOSTS:
    #             raise serializers.ValidationError("Photo URL must come from the upload service.")
    #         return value
    # # url validor for later when we confirm upload logic

class CommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = '__all__'
        read_only_fields = ['id', 'user_id', 'created_at', 'updated_at']

    def validate(self, attrs):
        if self.instance and 'post' in attrs:
            raise serializers.ValidationError({'post': 'Post cannot be changed after creation.'})
        return attrs

class LikeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Like
        fields = '__all__'
        read_only_fields = ['id', 'user_id', 'created_at']

