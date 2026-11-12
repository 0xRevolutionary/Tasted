from PIL import Image, UnidentifiedImageError
from rest_framework import serializers
from .models import Avatar, PostImage

MAX_AVATAR_SIZE = 2 * 1024 * 1024
MAX_POST_IMAGE_SIZE = 5 * 1024 * 1024
ALLOWED_IMAGE_FORMATS = {'JPEG', 'PNG', 'WEBP'}


def validate_image_file(value):
    try:
        image = Image.open(value)
        image_format = image.format
        image.verify()
    except (UnidentifiedImageError, OSError):
        raise serializers.ValidationError("Upload a valid image file.")
    finally:
        value.seek(0)

    if image_format not in ALLOWED_IMAGE_FORMATS:
        raise serializers.ValidationError(
            "Unsupported image type. Use JPEG, PNG, or WebP."
        )

    return value


class AvatarSerializer(serializers.ModelSerializer):
    class Meta:
        model = Avatar
        fields = ['user_id', 'avatar_pic', 'uploaded_at']

    def validate_avatar_pic(self, value):
        if value.size > MAX_AVATAR_SIZE:
            raise serializers.ValidationError(
                f"Avatar size should not exceed {MAX_AVATAR_SIZE // (1024 * 1024)}MB."
            )

        return validate_image_file(value)


class PostImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PostImage
        fields = ['id', 'user_id', 'image', 'uploaded_at']
        read_only_fields = ['id', 'user_id', 'uploaded_at']

    def validate_image(self, value):
        if value.size > MAX_POST_IMAGE_SIZE:
            raise serializers.ValidationError("Image size should not exceed 5MB.")

        return validate_image_file(value)
