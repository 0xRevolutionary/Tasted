from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
import uuid

# Create your models here.
class User(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.iiud4, editable=False)
    username = models.CharField(max_length=30)
    email = models.EmailField(max_length-254, unique=True)
    password_hash = ## will use the AbstractBaseUser
    role = models.CharField(max_length=30)
