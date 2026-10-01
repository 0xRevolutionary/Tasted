from django.http import HttpResponse
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework.permissions import IsAuthenticated
from .authentication import TokenAuthentication
from .models import *
from .serializer import *

# Create your views here.

class createResto(APIView):
	authentication_classes = [TokenAuthentication]
	def post(self, request):
		if Restaurant.objects.filter(business_user_id=request.user.id).exists():
			return Response({'error':'restaurant already exists'}, status=400)
#		resto_instance = Restaurant.objects.create(business_user_id=request.user.id)
		serializer = serialize_resto_user(data=request.data)
		serializer.is_valid(raise_exception=True)
		resto_instance=serializer.save(business_user_id=request.user.id)

		resto_instance.slug = request.data.get('slug');
		resto_instance.description = request.data.get('description');
		resto_instance.country= request.data.get('country')
		resto_instance.latitude = request.data.get('latitude')
		resto_instance.longitude = request.data.get('longitude')
		resto_instance.timezone = request.data.get('timezone')
		resto_instance.price_range  = request.data.get('price_range')
		resto_instance.phone = request.data.get('phone')
		resto_instance.save()
		resto_id = Restaurant.objects.get(id=resto_instance.id)
		return Response({'resto_id':resto_id.id},status=200)

class GetResto(APIView):
    authentication_classes=[]
    permission_classes=[AllowAny]
    def get(self, request):
        resto_id = request.query_params.get("id");
        if not resto_id:
            return Response({'error':'invalid resto_id'}, status=400);
        restaurant = Restaurant.objects.filter(id=resto_id)
#        if not restaurant:
#            return Response({'error':'resto doesn\'t exist'},status=400);
        serializer_resto = getresto_serializer(restaurant, many=True);
        return Response(serializer_resto.data,status=200)

class GetAllRestos(APIView):
    authentication_classes= []
    permission_classes= [AllowAny]
    def get(self, request):
        restos = Restaurant.objects.all()
        serializer_resto= getresto_serializer(restos,many=True)
        return Response(serializer_resto.data, status=400)

class GetRestoOFuser(APIView):
    authentication_classes= [TokenAuthentication]
    permission_classes=[IsAuthenticated]
    def get(self, request):
        #       restos= Restaurant.objects.all()
        restaurant = Restaurant.objects.filter(business_user_id=request.user.id)
        serializer_resto= getresto_serializer(restaurant, many=True);
        return Response(serializer_resto.data, status=200);

class UpdateResto(APIView):
    authentication_classes= [TokenAuthentication]
    permission_classes =[IsAuthenticated]
    def patch(self, request):
        if not Restaurant.objects.filter(business_user_id=request.user.id).exists():
            return Response({'error':'restaurant doesn\'t exists'}, status=400)
        restaurant = Restaurant.objects.get(business_user_id=request.user.id)
        serializer = serialize_resto_user(instance=restaurant, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        restaurant = serializer.save()
        slug = request.data.get('slug');
        description = request.data.get('description');
        country= request.data.get('country')
        latitude = request.data.get('latitude')
        longitude = request.data.get('longitude')
        timezone = request.data.get('timezone')
        price_range  = request.data.get('price_range')
        phone = request.data.get('phone')

        restaurant.slug = slug;
        restaurant.description = description 
        restaurant.country = country;
        restaurant.latitude=latitude;
        restaurant.longitude=longitude;
        restaurant.timezone=timezone;
        restaurant.price_range = price_range
        restaurant.phone = phone
        restaurant.save()
        return Response({'resto':'updated!'},status=200);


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
