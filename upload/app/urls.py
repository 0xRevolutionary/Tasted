from django.urls import path
from . import views

urlpatterns = [
        path('upload/avatar', views.SetAvatar.as_view(), name='upload_avatar'),
]
