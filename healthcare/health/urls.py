from django.urls import path

from .views import (
    DashboardView,
    DeleteHealthDataView,
    DiaryDetailView,
    DiaryListCreateView,
    HealthCheckView,
    ProfileView,
    ProgressView,
    RecalculateTargetsView,
    WeightDetailView,
    WeightListCreateView,
    APIRecalculateTargetsView,
    APIProfileView,
    APIDashboardView,
    APIDeleteHealthDataView,
    APIProgressView,
)

urlpatterns = [
    path("health", HealthCheckView.as_view(), name="health-check"),
    path("profile", ProfileView.as_view(), name="health-profile"),
    path("targets/recalculate", RecalculateTargetsView.as_view(), name="target-recalculate"),
    path("dashboard", DashboardView.as_view(), name="health-dashboard"),
    path("diary", DiaryListCreateView.as_view(), name="diary-list-create"),
    path("diary/<uuid:entry_id>", DiaryDetailView.as_view(), name="diary-detail"),
    path("weights", WeightListCreateView.as_view(), name="weight-list-create"),
    path("weights/<uuid:entry_id>", WeightDetailView.as_view(), name="weight-detail"),
    path("progress", ProgressView.as_view(), name="health-progress"),
    path("me", DeleteHealthDataView.as_view(), name="delete-health-data"),
    path("external/targets/recalculate", APIRecalculateTargetsView.as_view(), name="external-target-recalculate"),
    path("external/profile", APIProfileView.as_view(), name="external-health-profile"),
    path("external/dashboard", APIDashboardView.as_view(), name="external-health-dashboard"),
    path("external/me", APIDeleteHealthDataView.as_view(), name="external-delete-health-data"),
    path("external/progress", APIProgressView.as_view(), name="external-health-progress"),
]
