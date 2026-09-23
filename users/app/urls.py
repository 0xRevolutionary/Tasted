from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
        path('api/register', views.RegisterUser.as_view(), name='register'),
        path('api/login', views.LoginUser.as_view(), name='login'),
        path('api/token_refresh', TokenRefreshView.as_view(), name='token_refresh'),
]
