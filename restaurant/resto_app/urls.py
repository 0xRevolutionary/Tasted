from django.urls import path
from .views import *

urlpatterns = [
        path('create', createResto.as_view(), name='resto-create'),
        path('add-menu', createMenu.as_view(), name='adding-menu'),
	path('add-order', createOrder.as_view(), name='adding-order'),
#	path('', resto.as_view(), name='list-resto'),
]
