from datetime import date, timedelta

from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
import os
import requests
from rest_framework.permissions import AllowAny

from .models import FoodLogEntry, HealthProfile, NutritionTarget, WeightEntry, WeightGoal
from .serializers import (
    FoodLogEntrySerializer,
    HealthProfileSerializer,
    NutritionTargetSerializer,
    ProfileInputSerializer,
    WeightEntrySerializer,
    WeightGoalSerializer,
)
from .services import (
    active_goal,
    calculate_targets,
    current_target,
    date_range_start,
    empty_totals,
    goal_progress,
    latest_weight,
    profile_today,
    remaining_for,
    totals_for,
    weekly_averages,
)


def api_error(code: str, message: str, status_code: int = status.HTTP_400_BAD_REQUEST) -> Response:
    return Response(
        {"error": {"code": code, "message": message}},
        status=status_code,
    )


def user_id(request) -> str:
    return str(request.user.id)


def profile_for(uid: str) -> HealthProfile | None:
    return HealthProfile.objects.filter(user_id=uid).first()


def parse_date(value: str | None, fallback: date) -> date:
    if not value:
        return fallback
    try:
        return date.fromisoformat(value)
    except ValueError:
        raise ValueError("date must use YYYY-MM-DD format.")


def profile_state(uid: str, on_date: date | None = None) -> dict:
    profile = profile_for(uid)
    if profile is None:
        return {
            "profile": None,
            "goal": None,
            "target": None,
            "latest_weight_kg": None,
        }

    on_date = on_date or profile_today(profile)
    goal = active_goal(uid)
    target = current_target(uid, on_date)
    latest = latest_weight(uid)

    return {
        "profile": HealthProfileSerializer(profile).data,
        "goal": WeightGoalSerializer(
            goal,
            context={"progress_percent": goal_progress(goal, latest)},
        ).data
        if goal is not None
        else None,
        "target": NutritionTargetSerializer(target).data if target is not None else None,
        "latest_weight_kg": float(latest.weight_kg) if latest is not None else None,
    }

def get_uuid_by_apiKey(request):
    api_key = request.headers.get("X-API-Key")
    if not api_key:
        return None

    try:
        resp = requests.get(
                "http://user-management:8000/api/user/internal/getUserByApi",
                params={"apiKey": api_key},
                headers={'X-Internal-Api-Key': os.environ.get('INTERNAL_API_KEY')},
                timeout=3,
                )
    except requests.RequestException:
        return None

    if resp.status_code != 200:
        return None

    return resp.json().get("uuid")

class HealthCheckView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"status": "ok"})


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(profile_state(user_id(request)))

    def put(self, request):
        uid = user_id(request)
        serializer = ProfileInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        profile, _ = HealthProfile.objects.update_or_create(
            user_id=uid,
            defaults={
                "birth_date": data["birth_date"],
                "sex": data["sex"],
                "height_cm": data["height_cm"],
                "activity_level": data["activity_level"],
                "timezone": data.get("timezone") or "UTC",
            },
        )

        weight = data["weight_kg"]
        latest = latest_weight(uid)
        if latest is None or abs(float(latest.weight_kg) - float(weight)) >= 0.1:
            WeightEntry.objects.create(
                user_id=uid,
                weight_kg=weight,
                note="Initial weight" if latest is None else "Profile update",
            )

        goal = active_goal(uid)
        if goal is None:
            goal = WeightGoal.objects.create(
                user_id=uid,
                start_weight_kg=weight,
                target_weight_kg=data["target_weight_kg"],
                target_date=data["target_date"],
                status=WeightGoal.Status.ACTIVE,
            )
        else:
            goal.target_weight_kg = data["target_weight_kg"]
            goal.target_date = data["target_date"]
            goal.save(update_fields=["target_weight_kg", "target_date", "updated_at"])

        today = profile_today(profile)
        target_values = calculate_targets(profile, weight, goal, today)
        NutritionTarget.objects.update_or_create(
            user_id=uid,
            effective_from=today,
            defaults=target_values,
        )

        return Response(profile_state(uid, today))


class RecalculateTargetsView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        uid = user_id(request)
        profile = profile_for(uid)
        if profile is None:
            return api_error("PROFILE_REQUIRED", "Create a health profile first.")

        latest = latest_weight(uid)
        if latest is None:
            return api_error("WEIGHT_REQUIRED", "Add a weight entry before recalculating targets.")

        goal = active_goal(uid)
        today = profile_today(profile)
        target_values = calculate_targets(profile, latest.weight_kg, goal, today)
        target, _ = NutritionTarget.objects.update_or_create(
            user_id=uid,
            effective_from=today,
            defaults=target_values,
        )
        return Response(NutritionTargetSerializer(target).data)


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        uid = user_id(request)
        profile = profile_for(uid)
        fallback = profile_today(profile)
        try:
            selected_date = parse_date(request.query_params.get("date"), fallback)
        except ValueError as error:
            return api_error("INVALID_DATE", str(error))

        if profile is None:
            return Response(
                {
                    "date": selected_date.isoformat(),
                    "profile": None,
                    "goal": None,
                    "target": None,
                    "entries": [],
                    "totals": empty_totals(),
                    "remaining": empty_totals(),
                    "recent_foods": [],
                    "weight_summary": {
                        "latest_weight_kg": None,
                        "start_weight_kg": None,
                        "target_weight_kg": None,
                        "progress_percent": None,
                    },
                }
            )

        entries = list(
            FoodLogEntry.objects.filter(user_id=uid, log_date=selected_date).order_by(
                "created_at", "id"
            )
        )
        target = current_target(uid, selected_date)
        totals = totals_for(entries)
        recent_qs = FoodLogEntry.objects.filter(user_id=uid).order_by("-created_at")[:40]
        recent_foods = []
        seen = set()
        for entry in recent_qs:
            key = entry.name.strip().lower()
            if key in seen:
                continue
            seen.add(key)
            recent_foods.append(
                {
                    "name": entry.name,
                    "meal": entry.meal,
                    "calories_kcal": entry.calories_kcal,
                    "protein_g": float(entry.protein_g),
                    "carbs_g": float(entry.carbs_g),
                    "fat_g": float(entry.fat_g),
                }
            )
            if len(recent_foods) == 8:
                break

        goal = active_goal(uid)
        latest = latest_weight(uid)

        return Response(
            {
                "date": selected_date.isoformat(),
                "profile": HealthProfileSerializer(profile).data,
                "goal": WeightGoalSerializer(
                    goal,
                    context={"progress_percent": goal_progress(goal, latest)},
                ).data
                if goal is not None
                else None,
                "target": NutritionTargetSerializer(target).data if target is not None else None,
                "entries": FoodLogEntrySerializer(entries, many=True).data,
                "totals": totals,
                "remaining": remaining_for(target, totals),
                "recent_foods": recent_foods,
                "weight_summary": {
                    "latest_weight_kg": float(latest.weight_kg) if latest is not None else None,
                    "start_weight_kg": float(goal.start_weight_kg) if goal is not None else None,
                    "target_weight_kg": float(goal.target_weight_kg) if goal is not None else None,
                    "progress_percent": goal_progress(goal, latest),
                },
            }
        )


class DiaryListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        uid = user_id(request)
        profile = profile_for(uid)
        try:
            selected_date = parse_date(
                request.query_params.get("date"),
                profile_today(profile),
            )
        except ValueError as error:
            return api_error("INVALID_DATE", str(error))

        entries = list(
            FoodLogEntry.objects.filter(user_id=uid, log_date=selected_date).order_by(
                "created_at", "id"
            )
        )
        return Response(
            {
                "date": selected_date.isoformat(),
                "entries": FoodLogEntrySerializer(entries, many=True).data,
                "totals": totals_for(entries),
            }
        )

    def post(self, request):
        uid = user_id(request)
        serializer = FoodLogEntrySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        profile = profile_for(uid)
        log_date = serializer.validated_data.get("log_date") or profile_today(profile)
        entry = serializer.save(user_id=uid, log_date=log_date)
        return Response(FoodLogEntrySerializer(entry).data, status=status.HTTP_201_CREATED)


class DiaryDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_entry(self, request, entry_id):
        return get_object_or_404(FoodLogEntry, id=entry_id, user_id=user_id(request))

    def patch(self, request, entry_id):
        entry = self.get_entry(request, entry_id)
        serializer = FoodLogEntrySerializer(entry, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, entry_id):
        entry = self.get_entry(request, entry_id)
        entry.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class WeightListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        entries = WeightEntry.objects.filter(user_id=user_id(request)).order_by(
            "-measured_at", "-created_at"
        )
        return Response({"items": WeightEntrySerializer(entries, many=True).data})

    def post(self, request):
        serializer = WeightEntrySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        entry = serializer.save(user_id=user_id(request))
        return Response(WeightEntrySerializer(entry).data, status=status.HTTP_201_CREATED)


class WeightDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, entry_id):
        entry = get_object_or_404(
            WeightEntry,
            id=entry_id,
            user_id=user_id(request),
        )
        entry.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ProgressView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        uid = user_id(request)
        range_value = request.query_params.get("range", "30d")
        if range_value not in {"30d", "90d", "all"}:
            return api_error("INVALID_RANGE", "range must be 30d, 90d, or all.")

        profile = profile_for(uid)
        today = profile_today(profile)
        start = date_range_start(range_value, today)

        weights = WeightEntry.objects.filter(user_id=uid).order_by("-measured_at", "-created_at")
        if start is not None:
            weights = weights.filter(measured_at__date__gte=start)
        weights = list(weights)

        latest = latest_weight(uid)
        goal = active_goal(uid)

        week_start = timezone.now() - timedelta(days=7)
        recent_weights = list(
            WeightEntry.objects.filter(user_id=uid, measured_at__gte=week_start).order_by(
                "measured_at", "created_at"
            )
        )
        weekly_change = None
        if len(recent_weights) >= 2:
            weekly_change = round(
                float(recent_weights[-1].weight_kg) - float(recent_weights[0].weight_kg),
                2,
            )

        return Response(
            {
                "range": range_value,
                "weights": WeightEntrySerializer(weights, many=True).data,
                "goal": WeightGoalSerializer(
                    goal,
                    context={"progress_percent": goal_progress(goal, latest)},
                ).data
                if goal is not None
                else None,
                "latest_weight_kg": float(latest.weight_kg) if latest is not None else None,
                "progress_percent": goal_progress(goal, latest),
                "weekly_change_kg": weekly_change,
                "weekly_averages": weekly_averages(uid, today),
            }
        )


class DeleteHealthDataView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        uid = user_id(request)
        FoodLogEntry.objects.filter(user_id=uid).delete()
        NutritionTarget.objects.filter(user_id=uid).delete()
        WeightEntry.objects.filter(user_id=uid).delete()
        WeightGoal.objects.filter(user_id=uid).delete()
        HealthProfile.objects.filter(user_id=uid).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class APIRecalculateTargetsView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        uid = get_uuid_by_apiKey(request)
        if not uid:
            return api_error("INVALID_APIKEY", "The API Key you provided is not valid!")
        profile = profile_for(uid)
        if profile is None:
            return api_error("PROFILE_REQUIRED", "Create a health profile first.")

        latest = latest_weight(uid)
        if latest is None:
            return api_error("WEIGHT_REQUIRED", "Add a weight entry before recalculating targets.")

        goal = active_goal(uid)
        today = profile_today(profile)
        target_values = calculate_targets(profile, latest.weight_kg, goal, today)
        target, _ = NutritionTarget.objects.update_or_create(
            user_id=uid,
            effective_from=today,
            defaults=target_values,
        )
        return Response(NutritionTargetSerializer(target).data)

class APIProfileView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        uid = get_uuid_by_apiKey(request)
        if not uid:
            return api_error("INVALID_APIKEY", "The API Key you provided is not valid!")
        return Response(profile_state(uid))

    def put(self, request):
        uid = get_uuid_by_apiKey(request)
        if not uid:
            return api_error("INVALID_APIKEY", "The API Key you provided is not valid!")
        serializer = ProfileInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        profile, _ = HealthProfile.objects.update_or_create(
            user_id=uid,
            defaults={
                "birth_date": data["birth_date"],
                "sex": data["sex"],
                "height_cm": data["height_cm"],
                "activity_level": data["activity_level"],
                "timezone": data.get("timezone") or "UTC",
            },
        )

        weight = data["weight_kg"]
        latest = latest_weight(uid)
        if latest is None or abs(float(latest.weight_kg) - float(weight)) >= 0.1:
            WeightEntry.objects.create(
                user_id=uid,
                weight_kg=weight,
                note="Initial weight" if latest is None else "Profile update",
            )

        goal = active_goal(uid)
        if goal is None:
            goal = WeightGoal.objects.create(
                user_id=uid,
                start_weight_kg=weight,
                target_weight_kg=data["target_weight_kg"],
                target_date=data["target_date"],
                status=WeightGoal.Status.ACTIVE,
            )
        else:
            goal.target_weight_kg = data["target_weight_kg"]
            goal.target_date = data["target_date"]
            goal.save(update_fields=["target_weight_kg", "target_date", "updated_at"])

        today = profile_today(profile)
        target_values = calculate_targets(profile, weight, goal, today)
        NutritionTarget.objects.update_or_create(
            user_id=uid,
            effective_from=today,
            defaults=target_values,
        )

        return Response(profile_state(uid, today))

class APIDashboardView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        uid = get_uuid_by_apiKey(request)
        if not uid:
            return api_error("INVALID_APIKEY", "The API Key you provided is not valid!")
        profile = profile_for(uid)
        fallback = profile_today(profile)
        try:
            selected_date = parse_date(request.query_params.get("date"), fallback)
        except ValueError as error:
            return api_error("INVALID_DATE", str(error))

        if profile is None:
            return Response(
                {
                    "date": selected_date.isoformat(),
                    "profile": None,
                    "goal": None,
                    "target": None,
                    "entries": [],
                    "totals": empty_totals(),
                    "remaining": empty_totals(),
                    "recent_foods": [],
                    "weight_summary": {
                        "latest_weight_kg": None,
                        "start_weight_kg": None,
                        "target_weight_kg": None,
                        "progress_percent": None,
                    },
                }
            )

        entries = list(
            FoodLogEntry.objects.filter(user_id=uid, log_date=selected_date).order_by(
                "created_at", "id"
            )
        )
        target = current_target(uid, selected_date)
        totals = totals_for(entries)
        recent_qs = FoodLogEntry.objects.filter(user_id=uid).order_by("-created_at")[:40]
        recent_foods = []
        seen = set()
        for entry in recent_qs:
            key = entry.name.strip().lower()
            if key in seen:
                continue
            seen.add(key)
            recent_foods.append(
                {
                    "name": entry.name,
                    "meal": entry.meal,
                    "calories_kcal": entry.calories_kcal,
                    "protein_g": float(entry.protein_g),
                    "carbs_g": float(entry.carbs_g),
                    "fat_g": float(entry.fat_g),
                }
            )
            if len(recent_foods) == 8:
                break

        goal = active_goal(uid)
        latest = latest_weight(uid)

        return Response(
            {
                "date": selected_date.isoformat(),
                "profile": HealthProfileSerializer(profile).data,
                "goal": WeightGoalSerializer(
                    goal,
                    context={"progress_percent": goal_progress(goal, latest)},
                ).data
                if goal is not None
                else None,
                "target": NutritionTargetSerializer(target).data if target is not None else None,
                "entries": FoodLogEntrySerializer(entries, many=True).data,
                "totals": totals,
                "remaining": remaining_for(target, totals),
                "recent_foods": recent_foods,
                "weight_summary": {
                    "latest_weight_kg": float(latest.weight_kg) if latest is not None else None,
                    "start_weight_kg": float(goal.start_weight_kg) if goal is not None else None,
                    "target_weight_kg": float(goal.target_weight_kg) if goal is not None else None,
                    "progress_percent": goal_progress(goal, latest),
                },
            }
        )


class APIDeleteHealthDataView(APIView):
    permission_classes = [AllowAny]

    def delete(self, request):
        uid = get_uuid_by_apiKey(request)
        if not uid:
            return api_error("INVALID_APIKEY", "The API Key you provided is not valid!")
        FoodLogEntry.objects.filter(user_id=uid).delete()
        NutritionTarget.objects.filter(user_id=uid).delete()
        WeightEntry.objects.filter(user_id=uid).delete()
        WeightGoal.objects.filter(user_id=uid).delete()
        HealthProfile.objects.filter(user_id=uid).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class APIProgressView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        uid = get_uuid_by_apiKey(request)
        if not uid:
            return api_error("INVALID_APIKEY", "The API Key you provided is not valid!")
        range_value = request.query_params.get("range", "30d")
        if range_value not in {"30d", "90d", "all"}:
            return api_error("INVALID_RANGE", "range must be 30d, 90d, or all.")

        profile = profile_for(uid)
        today = profile_today(profile)
        start = date_range_start(range_value, today)

        weights = WeightEntry.objects.filter(user_id=uid).order_by("-measured_at", "-created_at")
        if start is not None:
            weights = weights.filter(measured_at__date__gte=start)
        weights = list(weights)

        latest = latest_weight(uid)
        goal = active_goal(uid)

        week_start = timezone.now() - timedelta(days=7)
        recent_weights = list(
            WeightEntry.objects.filter(user_id=uid, measured_at__gte=week_start).order_by(
                "measured_at", "created_at"
            )
        )
        weekly_change = None
        if len(recent_weights) >= 2:
            weekly_change = round(
                float(recent_weights[-1].weight_kg) - float(recent_weights[0].weight_kg),
                2,
            )

        return Response(
            {
                "range": range_value,
                "weights": WeightEntrySerializer(weights, many=True).data,
                "goal": WeightGoalSerializer(
                    goal,
                    context={"progress_percent": goal_progress(goal, latest)},
                ).data
                if goal is not None
                else None,
                "latest_weight_kg": float(latest.weight_kg) if latest is not None else None,
                "progress_percent": goal_progress(goal, latest),
                "weekly_change_kg": weekly_change,
                "weekly_averages": weekly_averages(uid, today),
            }
        )

