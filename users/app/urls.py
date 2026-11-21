from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
        path('register', views.RegisterUser.as_view(), name='register'),
        path('login', views.LoginUser.as_view(), name='login'),
        path('updateUserInfo', views.UpdateUser.as_view(), name='updateUserInfo'),
        path('token_refresh', TokenRefreshView.as_view(), name='token_refresh'),
        path('changeUserPass', views.ChangeUserPass.as_view(), name='changeUserPass'),
        path('getUserById', views.GetUserById.as_view(), name='GetUserById'),
        path('getFriends', views.GetFriends.as_view(), name='GetFriends'),
        path('getIdByUsername', views.GetIdByUsername.as_view(), name='GetIdByUsername'),
        path('getUsers', views.GetUsers.as_view(), name='GetUsers'),
        path('follow', views.FollowUser.as_view(), name='Follow'),
        path('unfollow', views.UnfollowUser.as_view(), name='Unfollow'),
        path('heartbeat', views.Heartbeat.as_view(), name='Heartbeat'),
        path('generateApiKey', views.GenerateApiKey.as_view(), name='generateApiKey'),
        path('internal/updateAvatar', views.UpdateAvatar.as_view(), name='update_avatar'),
        path('internal/getUserByApi', views.GetUserByApiKey.as_view(), name='getUserByApi'),
]
