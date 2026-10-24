from django.db import models


# Create your models here.
class PostIndex(models.Model):
    """
    Denormalized feed index maintained by consuming post.created events.
    """
    post_id = models.UUIDField(unique=True)
    user_id = models.UUIDField()
    restaurant_id = models.UUIDField()
    menu_item_id = models.UUIDField(null=True, blank=True)
    photo_url = models.TextField(null=True, blank=True)
    caption = models.TextField(null=True, blank=True)
    like_count = models.IntegerField(default=0)
    created_at = models.DateTimeField()

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return str(self.post_id)
