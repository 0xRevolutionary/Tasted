from django.urls import path
from .views import *

urlpatterns = [
        # resto routing       
        path('create', createResto.as_view(), name='resto-create'),
        path('user/', GetRestoOFuser.as_view(), name='resto-user-id'),#to change so it be the home page /restaurant/
        path('update/id', UpdateResto.as_view(), name='update-resto'),
        path('s/', GetAllRestos.as_view(),name='all-resto'),
        path('id/',GetResto.as_view(), name='resto-id'),
        
        #menu routing
        path('add-menu', createMenuItem.as_view(), name='adding-menu'),
        path('update-menu/', updateMenuItem.as_view(), name='update-menu'),
        path('menu/items/', getMenuOfresto.as_view(), name='getMainMenu'),
        path('internal/menu-items', getAllMenuItems.as_view(), name='all-menu-items'),
        path('menu/itemId/', getItemBYid.as_view(), name='getMenuById'),
        path('delete/Item/', deleteMenuItem.as_view(), name='deleteItem'),

        #order routing
        path('add-order/', createOrder.as_view(), name='createOrder'),
        path('get-order/', getOrders.as_view(), name='get-order'),
        path('restaurant-orders/', restaurantOrders.as_view(), name='restaurant-orders'),
]