from django.urls import include, path

urlpatterns = [
    path("api/healthcare/", include("health.urls")),
]
