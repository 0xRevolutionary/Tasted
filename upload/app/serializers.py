from PIL import Image, UnidentifiedImageError
from rest_framework import serializers
from .models import Avatar, PostImage

MAX_AVATAR_SIZE = 2 * 1024 * 1024  # 2MB
ALLOWED_AVATAR_FORMATS = {'JPEG', 'PNG', 'WEBP'}

class AvatarSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Avatar
        fields = ['user_id', 'avatar_pic', 'uploaded_at']

    def validate_avatar_pic(self, value):
        if value.size > MAX_AVATAR_SIZE:
            raise serializers.ValidationError(
                f"Avatar size should not exceed {MAX_AVATAR_SIZE // (1024 * 1024)}MB."
            )

        # Check the actual image format instead of the client-supplied content type,
        # which can be spoofed.
        try:
            image = Image.open(value)
            image_format = image.format
            image.verify()
        except (UnidentifiedImageError, OSError):
            raise serializers.ValidationError("Upload a valid image file.")
        finally:
            value.seek(0)

        if image_format not in ALLOWED_AVATAR_FORMATS:
            raise serializers.ValidationError(
                "Unsupported image type. Use JPEG, PNG, or WebP."
            )

        return value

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