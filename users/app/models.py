from django.db import models
from django.contrib.auth.models import AbstractUser
from django.contrib.postgres.fields import ArrayField
import uuid

# Create your models here.

class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=50)
    bio = models.CharField(max_length=500)
    avatar_url = models.CharField(max_length=150)
    follower_count = models.IntegerField()
    cuisine = ArrayField(models.CharField(max_length=50), blank=True, default=list)
    language = ArrayField(models.CharField(max_length=50), blank=True, default=list)
    price_range = ArrayField(models.IntegerField(), blank=True, default=list)
    apiKey = models.CharField(max_length=55, unique=True, blank=True)
    last_seen = models.DateTimeField(null=True, blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

class Follow(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    follower_id = models.UUIDField(default=uuid.uuid4, editable=False)
    following_id = models.UUIDField(default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['follower_id', 'following_id'],
                name='unique_follow_pair',
            ),
        ]
