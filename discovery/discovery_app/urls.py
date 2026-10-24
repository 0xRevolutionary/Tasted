from django.urls import path
from . import views

urlpatterns = [
    path('feed', views.FeedView.as_view(), name='feed'),
    path('search', views.SearchView.as_view(), name='search'),
    path('recommendations', views.RecommendationsView.as_view(), name='recommendations'),
]
