from django.db import models
import uuid
#from django.contrib.auth.models import AbstractUser

# Create your models here.
class Restaurant(models.Model):
    id=models.UUIDField(primary_key=True,default=uuid.uuid4, editable=False)
    business_user_id = models.UUIDField(unique=True, editable=False) # to add a check in views about multiple resto of the same user
    name = models.CharField(max_length=200);
    slug = models.CharField(max_length=200);
    description=models.TextField();
    address=models.CharField(max_length=200)
    city=models.CharField(max_length=200)
    country=models.CharField(max_length=200)
    latitude=models.DecimalField(max_digits=5,decimal_places=2) #"" note i need to verify that latitude needs only those digits"""
    longitude=models.DecimalField(max_digits=5,decimal_places=2) #''' the same thing '''
    timezone=models.CharField(max_length=100)
    price_range=models.CharField(max_length=100)
    phone=models.CharField(max_length=20)
    email=models.EmailField(max_length=50)
    logo_url=models.ImageField(upload_to = "logo/")
    current_status=models.CharField(max_length=100)
    opening_hours=models.DurationField()
    created_at=models.DateTimeField()
    updated_at=models.DateTimeField()
    #cuisine  //to check
    class Meta:
    	constraints= [
		models.UniqueConstraint(fields=["business_user_id"],name="unique");
	]

    def __str__(self):
        print(self.name,f" with id: {self.business_user_id}")

class MenuItems(models.Model):
    id=models.UUIDField(primary_key=True,default=uuid.uuid4, editable=False)
    restaurant_id=models.UUIDField(unique=True, editable=False);
    name=models.CharField(max_length=200);
    description=models.CharField(max_length=200);
    price=models.DecimalField(max_digits=10, decimal_places=4) #check the params assigned values;
    category=models.CharField(max_length=300)
    photo_url=models.CharField(max_length=200)
    available=models.BooleanField();
    created_at=models.DateTimeField()
    updated_at=models.DateTimeField()

    def __str__(self):
        print(f"this resto : {self.name}");

class OrderRequest(models.Model):
    id=models.UUIDField(primary_key=True,default=uuid.uuid4, editable=False)
    user_id=models.UUIDField(unique=True, editable=False)
    menu_item_id=models.UUIDField(unique=True, editable=False);
    status=models.CharField(max_length=10); # we need to check order state
    created_at=models.DateTimeField()
    updated_at=models.DateTimeField()
