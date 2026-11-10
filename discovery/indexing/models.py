import uuid

from django.db import models


class PostDocument(models.Model):
    # Identity of this document inside the Discovery service.
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    # Identity of the original Social Post.
    source_id = models.UUIDField(unique=True)

    # Information copied from the source Post.
    user_id = models.UUIDField()
    restaurant_id = models.UUIDField()
    menu_item_id = models.UUIDField(null=True, blank=True)

    caption = models.CharField(max_length=500)
    photo_url = models.URLField()
    rating = models.IntegerField()

    author_name = models.CharField(max_length=150, blank=True, default="")
    author_avatar_url = models.CharField(max_length=150, blank=True, default="")
    restaurant_name = models.CharField(max_length=150, blank=True, default="")
    menu_item_name = models.CharField(max_length=250, blank=True, default="")

    # Text used by Discovery to search for this post.
    searchable_text = models.TextField()

    # Source publication time, not the time this document was created.
    published_at = models.DateTimeField()

    # When this Discovery document was created or last updated.
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.caption[:50]


class UserDocument(models.Model):
    """
    Projection of a user profile maintained for search and filtering.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    # Identity of the original user in the source identity namespace.
    source_id = models.UUIDField(unique=True)

    # Profile fields copied from the source service.
    username = models.CharField(max_length=150, blank=True, default="")
    bio = models.TextField(blank=True, default="")
    avatar_url = models.CharField(max_length=150, blank=True, default="")
    follower_count = models.IntegerField(default=0)
    role = models.CharField(max_length=50, blank=True, default="")
    cuisine_preferences = models.JSONField(default=list, blank=True)
    language_preferences = models.JSONField(default=list, blank=True)
    price_range_preferences = models.JSONField(default=list, blank=True)

    searchable_text = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.username or str(self.source_id)


class MenuItemDocument(models.Model):
    """
    Projection of a restaurant menu item maintained for search and filtering.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    # Identity of the original menu item in the source restaurant namespace.
    source_id = models.UUIDField(unique=True)
    restaurant_id = models.UUIDField()

    name = models.CharField(max_length=250)
    description = models.TextField(blank=True, default="")
    category = models.CharField(max_length=150, blank=True, default="")
    photo_url = models.CharField(max_length=200, blank=True, default="")

    price = models.DecimalField(max_digits=10, decimal_places=2)
    is_active = models.BooleanField(default=True)

    searchable_text = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name
