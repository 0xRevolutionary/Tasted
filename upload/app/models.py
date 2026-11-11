from django.db import models
import uuid

# Create your models here.

class Avatar(models.Model):
    user_id = models.UUIDField(unique=True)
    avatar_pic = models.ImageField(upload_to='avatar_pics/')
    uploaded_at = models.DateTimeField(auto_now=True)

class PostImage(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.UUIDField()
    image = models.ImageField(upload_to='post_images/')
    uploaded_at = models.DateTimeField(auto_now=True)