from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
        path('api/register', views.RegisterUser.as_view(), name='register'),
        path('api/login', views.LoginUser.as_view(), name='login'),
        path('api/updateUserInfo', views.UpdateUser.as_view(), name='updateUserInfo'),
        path('api/token_refresh', TokenRefreshView.as_view(), name='token_refresh'),
        path('api/changeUserPass', views.ChangeUserPass.as_view(), name='changeUserPass'),
        path('api/getUserById', views.GetUserById.as_view(), name='GetUserById'),
        path('api/getUsers', views.GetUsers.as_view(), name='GetUsers'),
        path('api/follow', views.FollowUser.as_view(), name='Follow'),
        path('api/unfollow', views.UnfollowUser.as_view(), name='Unfollow'),
        path('api/heartbeat', views.Heartbeat.as_view(), name='Heartbeat'),
        path('internal/updateAvatar', views.UpdateAvatar.as_view(), name='update_avatar'),
]
