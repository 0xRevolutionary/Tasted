from django.urls import path
from .views import createResto

urlpatterns = [
        path('home', createResto.as_view(), name='resto-create'),
]
