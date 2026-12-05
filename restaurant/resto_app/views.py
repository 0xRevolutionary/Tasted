import uuid
from urllib.error import URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

from django.conf import settings

from .models import *
from .serializer import *
from rest_framework import status
from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .authentication import TokenAuthentication
from rest_framework.permissions import AllowAny
from rest_framework.permissions import IsAuthenticated
from .permissions import IsInternalService

from .serializer import *


def _blank_coordinate(data):
    """Return the name of a coordinate field that is present but blank."""
    if not hasattr(data, 'get'):
        return None
    for field in ('latitude', 'longitude'):
        value = data.get(field)
        if value is not None and str(value).strip() == '':
            return field
    return None


class createResto(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != "food_business":
            return Response({'error':'unauthorized to create a resto'}, status=403)
        if not hasattr(request.data, 'get'):
            return Response({'error':'invalid request body'}, status=400)
        blank_field = _blank_coordinate(request.data)
        if blank_field:
            return Response({'error':f'{blank_field} cannot be blank'}, status=400)
        if Restaurant.objects.filter(business_user_id=request.user.id).exists():
            return Response({'error':'restaurant already exists'}, status=400)
        #resto_instance = Restaurant.objects.create(business_user_id=request.user.id)
        serializer = serialize_resto_user(data=request.data)
        serializer.is_valid(raise_exception=True)
        resto_instance=serializer.save(business_user_id=request.user.id)
        resto_id = Restaurant.objects.get(id=resto_instance.id)
        return Response({'resto_id':resto_id.id, 'business_user_id':resto_id.business_user_id},status=200)

class GetResto(APIView):
    authentication_classes=[TokenAuthentication]
    permission_classes=[IsAuthenticated]

    def get(self, request):
        resto_id = request.query_params.get("id")
        if not resto_id:
            return Response({'error':'id is required'}, status=400)
        try:
            resto_id = uuid.UUID(resto_id)
        except ValueError:
            return Response({'error':'invalid resto_id'}, status=400)
        
        restaurant = get_object_or_404(Restaurant, id=resto_id)
        serializer = getresto_serializer(restaurant)
        return Response(serializer.data,status=200)

class GetAllRestos(APIView):
    authentication_classes= []
    permission_classes= [AllowAny]
    def get(self, request):
        restos = Restaurant.objects.all()
        serializer_resto= getresto_serializer(restos,many=True)
        return Response(serializer_resto.data, status=200)

class GetRestoOFuser(APIView):
    authentication_classes= [TokenAuthentication]
    permission_classes=[IsAuthenticated]
    def get(self, request):
        #       restos= Restaurant.objects.all()
        restaurant = Restaurant.objects.filter(business_user_id=request.user.id)
        serializer_resto= getresto_serializer(restaurant, many=True)
        return Response(serializer_resto.data, status=200)

class UpdateResto(APIView):
    authentication_classes= [TokenAuthentication]
    permission_classes =[IsAuthenticated]
    def patch(self, request):
        if not hasattr(request.data, 'get'):
            return Response({'error':'invalid request body'}, status=400)
        blank_field = _blank_coordinate(request.data)
        if blank_field:
            return Response({'error':f'{blank_field} cannot be blank'}, status=400)
        if not Restaurant.objects.filter(business_user_id=request.user.id).exists():
            return Response({'error':'restaurant doesn\'t exists'}, status=400)
        restaurant = Restaurant.objects.get(business_user_id=request.user.id)
        serializer = serialize_resto_user(instance=restaurant, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        restaurant = serializer.save()
        return Response({'resto':'updated!'},status=200)


class createMenuItem(APIView):
    authentication_classes=[TokenAuthentication]
    permission_classes=[IsAuthenticated]
    def post(self, request):
        if not hasattr(request.data, 'get'):
            return Response({'error':'invalid request body'}, status=400)
        #authorization check----
        restos = Restaurant.objects.filter(business_user_id=request.user.id).first()
        if not restos:
            return Response({'error':'restaurant not found!'}, status=401)
        if not request.user.role == "food_business":
            return Response({'error':'Unauthorized!'}, status=401)
        #------
        #resto_id = request.data.get("resto_id")
        #if not resto_id:
        #    return Response({'error':'resto_id is required'}, status=400)
        #try:
        #    resto_id = uuid.UUID(resto_id)
        #except ValueError:
        #    return Response({'error':'invalid resto_id'}, status=400)

        #if not Restaurant.objects.filter(id=resto_id).exists():
        #     return Response({'error':'resto id not found'}, status=400)
        name = request.data.get("name")
        if not name:
            return Response({'error':'name is required'}, status=400)
        if MenuItems.objects.filter(name=name, restaurant_id=restos.id).exists():
            return Response({'error':'item with this name already exists'}, status=400)
        serializer = serialize_items(data=request.data)
        serializer.is_valid(raise_exception=True)
        menu_instance=serializer.save(restaurant_id=restos.id)
        menu_instance.status = True;
        menu_instance.save()
        return Response({'created-menuItem-id':menu_instance.id}, status=200)

class updateMenuItem(APIView):
    authentication_classes=[TokenAuthentication]
    permission_classes=[IsAuthenticated]
    def patch(self, request):
        restos= Restaurant.objects.filter(business_user_id=request.user.id).first()
        if not restos:
            return Response({'error':'restaurant not found!'}, status=401)
        menu_item=request.query_params.get("item_id")
        if not menu_item:
            return Response({'error':'item_id error!'}, status=400)
        try:
            menu_item=uuid.UUID(menu_item)
        except ValueError:
            return Response({'error':'invalid item_id'}, status=400)

        menu_item=MenuItems.objects.filter(id=menu_item, restaurant_id=restos.id).first()
        if not menu_item:
            return Response({'error':'menu item not found!'}, status=400)
        serializer = serialize_items(instance=menu_item, data=request.data,partial=True)
        serializer.is_valid(raise_exception=True)
        menu_instance= serializer.save()
        return Response({'updated successfuly':menu_instance.name}, status=200)

class getMenuOfresto(APIView):
    authentication_classes= []
    permission_classes=[AllowAny]
    def get(self, request):
        resto_id=request.query_params.get("resto_id")
        if not resto_id:
            return Response({'error':'invalid resto_id'},status=400)
        try:
            resto_id=uuid.UUID(resto_id)
        except ValueError:
            return Response({'error':'invalid resto_id!'},status=400)
        items = MenuItems.objects.filter(restaurant_id=resto_id)
        serializer = serialize_items(items, many=True)
        return Response(serializer.data, status=200)

class getAllMenuItems(APIView):
    authentication_classes = []
    permission_classes = [IsInternalService]

    def get(self, request):
        items = MenuItems.objects.all().order_by('name')
        serializer = serialize_items(items, many=True)
        return Response(serializer.data, status=200)

class getItemBYid(APIView):
    authentication_classes=[TokenAuthentication]
    permission_classes=[IsAuthenticated]
    def get(self, request):
        item_id=request.query_params.get("item_id")
        if not item_id:
            return Response({'error':'item_id error!'}, status=400)
        try:
            item_id=uuid.UUID(item_id)
        except ValueError:
            return Response({'error':'invalid item_id'}, status=400)
        menuItem = get_object_or_404(MenuItems, id=item_id)
        serializer = serialize_items(menuItem)

        return Response(serializer.data, status=200)

class deleteMenuItem(APIView):
    authentication_classes=[TokenAuthentication]
    permission_classes=[IsAuthenticated]
    def delete(self, request):
        restos= Restaurant.objects.filter(business_user_id=request.user.id).first()
        if not restos:
            return Response({'error':'restaurant not found!'}, status=401)
        item_id=request.query_params.get("item_id")
        if not item_id:
            return Response({'error':'item_id error!'}, status=400)
        try:
            item_id=uuid.UUID(item_id)
        except ValueError:
            return Response({'error':'invalid item_id'}, status=400)
        menu_items=MenuItems.objects.filter(id=item_id, restaurant_id=restos.id).first()
        if not menu_items:
            return Response({'error':'menu item not found!'}, status=400)
        photo_url = menu_items.photo_url
        deleted_id=menu_items.id
        menu_items.delete()
        self.delete_item_photo(photo_url, request.user.id)
        return Response({'deleted successfuly!':deleted_id}, status=200)

    def delete_item_photo(self, photo_url, user_id):
        """Best-effort cleanup of the item photo stored on the upload service."""
        if not photo_url:
            return
        try:
            if not urlsplit(photo_url).path.startswith('/media/post_images/'):
                return
            query = urlencode({'photo_url': photo_url, 'user_id': str(user_id)})
            photo_request = Request(
                f"{settings.UPLOAD_SERVICE_URL.rstrip('/')}/internal/post-images/?{query}",
                headers={'X-Internal-Api-Key': settings.INTERNAL_API_KEY or ''},
                method='DELETE',
            )
            with urlopen(photo_request, timeout=5):
                pass
        except (URLError, OSError, ValueError):
            pass

class createOrder(APIView):
    authentication_classes=[TokenAuthentication]
    permission_classes=[IsAuthenticated]
    def post(self, request):
        if not hasattr(request.data, 'get'):
            return Response({'error':'invalid request body'}, status=400)
        if request.user.role != "food_lover":
            return Response({'error':'only food lovers can place orders'}, status=403)
        item_id = request.data.get("item_id")
        if not item_id:
            return Response({'error':'invalid item_id'}, status=400)
        try:
            item_id = uuid.UUID(item_id)
        except (ValueError, TypeError, AttributeError):
            return Response({'error':'invalid item_id'}, status=400)
        menu_item= MenuItems.objects.filter(id=item_id).first()
        if not menu_item:
            return Response({'error':'item not found'}, status=400)
        resto_id=request.data.get("resto_id")
        if not resto_id:
            return Response({'error':'invalid resto_id'}, status=400)
        try:
            resto_id = uuid.UUID(resto_id)
        except (ValueError, TypeError, AttributeError):
            return Response({'error':'invalid resto_id'}, status=400)
        if not resto_id or not Restaurant.objects.filter(id=resto_id).first():
            return Response({'error':'resto not found'}, status=400)
        if menu_item.restaurant_id != resto_id:
            return Response({"error": "item does not belong to this restaurant"}, status=400,)
        
        serializer = serialize_order(data=request.data)
        serializer.is_valid(raise_exception=True)
        order_instance=serializer.save(user_id=request.user.id, menu_item_id=request.data.get("item_id"),resto_id=resto_id,status='pending')
        return Response({'order-created-id':order_instance.id}, status=200)

class getOrders(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]
    def get(self, request):
        orders=OrderRequest.objects.filter(user_id=request.user.id)
        order_id = request.query_params.get("order_id")
        if order_id:
            try:
                order_id = uuid.UUID(order_id)
            except (ValueError, TypeError, AttributeError):
                return Response({'error':'invalid order_id'}, status=400)
            orders = orders.filter(id=order_id)
            if not orders.first():
                return Response({'error':'no orders for now'}, status=400)
        serializer= serialize_order_detail(orders.order_by('-created_at'),many=True)
        return Response(serializer.data, status=200)

class restaurantOrders(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def get_restaurant_ids(self, request):
        return Restaurant.objects.filter(
            business_user_id=request.user.id
        ).values_list('id', flat=True)

    def get(self, request):
        if request.user.role != "food_business":
            return Response({'error':'unauthorized to view restaurant orders'}, status=403)
        orders = OrderRequest.objects.filter(
            resto_id__in=self.get_restaurant_ids(request)
        ).order_by('-created_at')
        serializer = serialize_order_detail(orders, many=True)
        return Response(serializer.data, status=200)

    def delete(self, request):
        if request.user.role != "food_business":
            return Response({'error':'unauthorized to manage restaurant orders'}, status=403)
        order_id = request.query_params.get("order_id")
        try:
            order_id = uuid.UUID(order_id)
        except (ValueError, TypeError, AttributeError):
            return Response({'error':'invalid order_id'}, status=400)
        order = OrderRequest.objects.filter(
            id=order_id,
            resto_id__in=self.get_restaurant_ids(request),
        ).first()
        if not order:
            return Response({'error':'order not found'}, status=404)
        order.delete()
        return Response({'status':'order marked as done'}, status=200)
