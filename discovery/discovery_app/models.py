import uuid

from django.db import models


class DiscoveryDocument(models.Model):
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

    # Text used by Discovery to search for this post.
    searchable_text = models.TextField()

    # Source publication time, not the time this document was created.
    published_at = models.DateTimeField()

    # Whether this document can appear in discovery results.
    is_active = models.BooleanField(default=True)

    # When this Discovery document was created or last updated.
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.caption[:50]
