import uuid

from django.db import models

# from django.contrib.auth.models import AbstractUser


# Create your models here.
class Restaurant(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    business_user_id = models.UUIDField(
        unique=True, editable=False, null=True
    )  # to add a check in views about multiple resto of the same user
    name = models.CharField(max_length=200, null=False)
    slug = models.CharField(max_length=200, null=True)
    description = models.TextField(null=True)
    address = models.CharField(max_length=200, null=True)
    city = models.CharField(max_length=200, null=True)
    country = models.CharField(max_length=200, null=True)
    latitude = models.DecimalField(
        max_digits=5, decimal_places=2, null=True
    )  # "" note i need to verify that latitude needs only those digits"""
    longitude = models.DecimalField(
        max_digits=5, decimal_places=2, null=True
    )  #''' the same thing '''
    timezone = models.CharField(max_length=100, null=True)
    price_range = models.CharField(max_length=100, null=True)
    phone = models.CharField(max_length=20, null=True)
    email = models.EmailField(max_length=254, null=True)
    logo_url = models.ImageField(upload_to="logo/", null=True)
    current_status = models.CharField(max_length=100, null=True)
    opening_hours = models.TimeField(null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    # cuisine  //to check

    def __str__(self):
        print(self.name, f" with id: {self.business_user_id}")


class MenuItems(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    restaurant_id = models.UUIDField(editable=False, null=True)
    name = models.CharField(max_length=200, null=False)
    description = models.CharField(max_length=200, null=True)
    price = models.DecimalField(max_digits=10, decimal_places=4, null=False)
    category = models.CharField(max_length=300, null=True)
    photo_url = models.CharField(max_length=200, null=True)
    available = models.BooleanField(null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["name", "restaurant_id"], name="unique_item_per_resto"
            )
        ]


class OrderRequest(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.UUIDField(editable=False, null=True)
    menu_item_id = models.UUIDField(editable=False, null=True)
    resto_id = models.UUIDField(editable=False, null=True)
    status = models.CharField(max_length=10, null=True)  # we need to check order state
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
