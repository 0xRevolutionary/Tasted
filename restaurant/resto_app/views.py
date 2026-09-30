from django.http import HttpResponse
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from .authentication import TokenAuthentication
from .models import *
from .serializer import *

# Create your views here.
class createResto(APIView):
	authentication_classes = [TokenAuthentication]
	def post(self, request):
		if Restaurant.objects.filter(business_user_id=request.user.id).exists():
			return Response({'error':'restaurant already exists'}, status=400)
		resto_instance = Restaurant.objects.get_or_create(business_user_id=request.user.id)
		serializer = serialize_resto_user(resto_instance, data=request.data,partial=True)
		if serializer.is_valid():
			serializer.save()
		slug = request.data.get('slug');
		description = request.data.get('description');
		country= request.data.get('country')
		latitude = request.data.get('latitude')
		longitude = request.data.get('longitude')
		timezone = request.data.get('timezone')
		price_range  = request.data.get('price_range')
		phone = request.data.get('phone')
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
		resto_id = Restaurant.objects.get(id=restaurant.id)
		return Response({'resto_id':resto_id.id},status=200)

class GetResto(APIView):
    def get(self, request, resto_id):
        if not resto_id:
            return Response({'error':'invalid resto_id'}, status=400);
        restaurant = Restaurant.objects.filter(id=resto_id)
        if not restaurant:
            return Response({'error':'resto doesn\'t exist'},status=400);
        serializer_resto = getresto_serializer(restaurant);
        return Response(
            serializer_resto.data,status=200
        )
class GetAllRestos(APIView):
    def get(self, request):
        restos = Restaurant.objects.all().filter(id)
        if restos:
            return Response(restos, status=200)
        else:
            return Response({'error':'not restaurants'}, status=400)
class GetRestoOFuser(APIView):
    def get(self, request):
        restaurant = Restaurant.objects.get(business_user_id=request.user.id)
        if not restaurant:
            return Response({'error':'yu don\'t have a resto'}, status=400)
        return Response({'resto-id':restaurant.id}, status=200);
class UpdateResto(APIView):
    classes_auth = [TokenAuthentication];
    def patch(self, request, resto_id):
        if not resto_id:
            return Response({'error':'invalid resto_id'}, status=400);
        restaurant = Restaurant.objects.filter(id=resto_id)
        serializer = serialize_resto_user(restaurant, data=request.data,partial=True)
       	if serializer.is_valid():
       	    serializer.save()
        slug = request.data.get('slug');
        description = request.data.get('description');
        country= request.data.get('country')
        latitude = request.data.get('latitude')
        longitude = request.data.get('longitude')
        timezone = request.data.get('timezone')
        price_range  = request.data.get('price_range')
        phone = request.data.get('phone')
        if phone and slug and description and country and latitude and longitude and timezone and price_range:
            restaurant.slug = slug;
            restaurant.description = description 
            restaurant.country = country;
            restaurant.latitude=latitude;
            restaurant.longitude=longitude;
            restaurant.timezone=timezone;
            restaurant.price_range = price_range
            restaurant.phone = phone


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
