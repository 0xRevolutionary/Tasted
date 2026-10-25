from django.urls import path
from . import views

urlpatterns = [
        path('upload/avatar', views.SetAvatar.as_view(), name='upload_avatar'),
        path('upload/post-image', views.UploadPostImage.as_view(), name='upload_post_image'),
]
