
from django.http import HttpResponse
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import *

# Create your views here.
class createResto(APIView):
	#check auth
	def post(self, request):
		name = request.data['name'];
		slug = request.data['slug'];
		if not name or not slug:
			error = {'error':'empty field not allowed'}
			status=status.HTTP_400_BAD_REQUEST
			return Response(error,status)

		restaurant=Restaurant.objects.create({'name':name, 'slug':slug})
		restaurant.save()
		return Response(status=status.HTTP_200_OK)

	def get(self, request):
		id=request.query_params.get('resto_id')
		restaurant = Restaurant.objects.filter(id=id)
		return Response
		(
			{
				'name':restaurant.name,
				'slug':restaurant.slug
			}
		)
