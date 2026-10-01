from django.urls import path
from .views import *

urlpatterns = [
        path('create', createResto.as_view(), name='resto-create'),
        path('add-menu', createMenu.as_view(), name='adding-menu'),
        path('add-order', createOrder.as_view(), name='adding-order'),
        #        path('<uuid:resto_id>/',GetResto.as_view(), name='resto-id'),
        path('user/', GetRestoOFuser.as_view(), name='resto-user-id'),#to change so it be the home page /restaurant/
        path('update/id', UpdateResto.as_view(), name='update-resto'),
        path('s/', GetAllRestos.as_view(),name='all-resto'),
        path('id/',GetResto.as_view(), name='resto-id'),
        
]
