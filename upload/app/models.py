from django.db import models
import uuid

# Create your models here.

class Avatar(models.Model):
    user_id = models.UUIDField(unique=True)
    avatar_pic = models.ImageField(upload_to='avatar_pics/')
    uploaded_at = models.DateTimeField(auto_now=True)
