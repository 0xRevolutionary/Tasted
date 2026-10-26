from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
import uuid
# Create your models here.

class Post(models.Model):
    class PostType(models.TextChoices):
        FOOD_LOVER = "food_lover", "Food Lover"
        FOOD_BUSINESS = "food_business", "Food Business"

    class Meta:
        ordering = ['-created_at']
<<<<<<< HEAD

<<<<<<< HEAD
    # read only
=======
>>>>>>> ee9bfdd (Added Filetring in Post endpoint, Models set in Admin Panel with superuser in the entrypoint. (and few adjustements on error handling))
=======
    
    # read only
>>>>>>> c2810db (build tests for unique business logic cases)
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.UUIDField()
    post_type = models.CharField(max_length=20, choices=PostType.choices, default=PostType.FOOD_LOVER) # default type is temporary until we got it from the JWT # keeping it or removing it is a decision for later
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    # writable
    post_type = models.CharField(max_length=20, choices=PostType.choices, default=PostType.FOOD_LOVER) # default type is temporary until we got it from the JWT # keeping it or removing it is a decision for later
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    # writable
    restaurant_id = models.UUIDField()
    menu_item_id = models.UUIDField(null=True, blank=True)
    rating = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)], null=True, blank=True)
    rating = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)], null=True, blank=True)
    caption = models.CharField(max_length=500)
    photo_url = models.URLField()

class Comment(models.Model):
    class Meta:
        ordering = ['-created_at']

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    post = models.ForeignKey(Post, related_name='comments', on_delete=models.CASCADE)
    user_id = models.UUIDField()
    text = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class Like(models.Model):
    class Meta:
        ordering = ['-created_at']

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    post = models.ForeignKey(Post, related_name="likes", on_delete=models.CASCADE)
    user_id = models.UUIDField()
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['post', 'user_id'], name='unique_post_user_like')
        ]

