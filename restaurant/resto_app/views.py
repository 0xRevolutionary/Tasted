from django.http import HttpResponse
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from .authentication import TokenAuthentication
from .models import *
from .serializer import *

# Create your views here.
class createResto(APIView):
	#check auth
#	@auth_user
	authentication_classes = [TokenAuthentication]
	def post(self, request):#don't foget to modify in models null=true to false
		#user_id = request.data.get('userId')
#		if not request.user.id:
#			return Response({'error':'Unauthorized access'}, status=401)
		resto_instance, _ = Restaurant.objects.get_or_create(business_user_id=request.user.id)
		serializer = serialize_resto_user(resto_instance, data=request.data,partial=True)
		if serializer.is_valid():
			serializer.save()
#		else:
#			return Response({'error':'creds not valid'}, status=400)
#		name = request.data.get('name');
#		if not name:
#			return Response({'error':'name is required'},400)
		slug = request.data.get('slug');
		description = request.data.get('description');
#		address = request.data.get('address');
#		if not address:
#			return Response({'error':'address is required'},400)
#		city = request.data.get('city');
#		if not city:
#			return Response({'error':'city is required'},400)
		country= request.data.get('country')
		latitude = request.data.get('latitude')
		longitude = request.data.get('longitude')
		timezone = request.data.get('timezone')
		price_range  = request.data.get('price_range')
		phone = request.data.get('phone')
#		email = request.data.get('email')
#		if not email:
#			return Response({'error':'email is required'},400)
#		opening_hours = request.data.get('opening_hours')
#		if not opening_hours:
#			return Response({'error':'opening-hours is required'},400)

#		restaurant=Restaurant.objects.create(
#						name=name,
#						slug=slug,
#						description=description,
#						address=address,
#						city=city,
#						country=country,
#						latitude=latitude,
#						longitude=longitude,
#						timezone=timezone,
#						price_range=price_range,
#						phone=phone,
#						email=email,
#						opening_hours=opening_hours)
		restaurant=Restaurant.objects.create(
						slug=slug,
						description=description,
						country=country,
						latitude=latitude,
						longitude=longitude,
						timezone=timezone,
						price_range=price_range,
						phone=phone,
						)
		restaurant.save()
		resto_id = Restaurant.objects.filter(id)
		return Response({'resto_id':resto_id},status=200)

	def get(self, request):
		id=request.query_params.get('resto_id')
		try:
			restaurant = Restaurant.objects.filter(id=id)
		except Restaurant.DoesNotExist:
			return Response({'error':'resto doesn\'t exist'},status=400);
		return Response(
			{
				'name':restaurant.name,
				'slug':restaurant.slug,
				'description':restaurant.description,
				'address':restaurant.address,
				'city':restaurant.city
			}
		)

class createMenu(APIView):
	def post(self, request):
		name =request.data.get('menu-name')
		description= request.data.get('description')
		price = request.data.get('price')
		category= request.data.get('category')
		available=request.data.get('available')
#photo
	def get(self, request):
		id=request.query_params.get('menu_id')
		try:
			menuItem= MenuItems.objects.filter(id=id)
		except MenuItems.DoesNotExist:
			return Response({'error':'menuItem not found'},status=400)
		return Response(
		{'name':menuItem.name,
		'description':menuItem.description,
		'price': menuItem.price,
		'category': menuItem.category}
		)

class createOrder(APIView):
	def post(self, request):
		name=request.data.get('order-name');	
