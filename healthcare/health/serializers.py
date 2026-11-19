from datetime import date, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from rest_framework import serializers

from .models import FoodLogEntry, HealthProfile, NutritionTarget, WeightEntry, WeightGoal


class HealthProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = HealthProfile
        fields = [
            "birth_date",
            "sex",
            "height_cm",
            "activity_level",
            "timezone",
            "created_at",
            "updated_at",
        ]


class WeightGoalSerializer(serializers.ModelSerializer):
    progress_percent = serializers.SerializerMethodField()

    class Meta:
        model = WeightGoal
        fields = [
            "start_weight_kg",
            "target_weight_kg",
            "target_date",
            "status",
            "progress_percent",
        ]

    def get_progress_percent(self, goal):
        return self.context.get("progress_percent")


class NutritionTargetSerializer(serializers.ModelSerializer):
    class Meta:
        model = NutritionTarget
        fields = ["effective_from", "calories_kcal", "protein_g", "carbs_g", "fat_g"]


class FoodLogEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodLogEntry
        fields = [
            "id",
            "log_date",
            "meal",
            "name",
            "calories_kcal",
            "protein_g",
            "carbs_g",
            "fat_g",
            "notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        extra_kwargs = {"log_date": {"required": False}}

    def validate_name(self, value):
        name = value.strip()
        if not name:
            raise serializers.ValidationError("Food name is required.")
        return name

    def validate_log_date(self, value):
        # Allow one day of slack so users in timezones ahead of the server can
        # log their local "today" without a false future-date error.
        if value > date.today() + timedelta(days=1):
            raise serializers.ValidationError("Food entries cannot be in the future.")
        return value


class WeightEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = WeightEntry
        fields = ["id", "weight_kg", "measured_at", "note", "created_at"]
        read_only_fields = ["id", "created_at"]


class ProfileInputSerializer(serializers.Serializer):
    birth_date = serializers.DateField()
    sex = serializers.ChoiceField(
        choices=HealthProfile.Sex.choices,
        default=HealthProfile.Sex.UNSPECIFIED,
    )
    height_cm = serializers.DecimalField(max_digits=5, decimal_places=1, min_value=50, max_value=300)
    activity_level = serializers.ChoiceField(
        choices=HealthProfile.ActivityLevel.choices,
        default=HealthProfile.ActivityLevel.MODERATE,
    )
    timezone = serializers.CharField(max_length=64, default="UTC", required=False)
    weight_kg = serializers.DecimalField(
        max_digits=5, decimal_places=2, min_value=20, max_value=500
    )
    target_weight_kg = serializers.DecimalField(
        max_digits=5, decimal_places=2, min_value=20, max_value=500
    )
    target_date = serializers.DateField()

    def validate_birth_date(self, value):
        today = date.today()
        if value > today:
            raise serializers.ValidationError("Birth date cannot be in the future.")
        age = today.year - value.year - ((today.month, today.day) < (value.month, value.day))
        if age < 13:
            raise serializers.ValidationError("You must be at least 13 years old.")
        if age > 120:
            raise serializers.ValidationError("Please enter a valid birth date.")
        return value

    def validate_timezone(self, value):
        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError):
            raise serializers.ValidationError("Unknown timezone.")
        return value

    def validate_target_date(self, value):
        # Same one-day slack for users behind the server's timezone.
        if value < date.today() - timedelta(days=1):
            raise serializers.ValidationError("Target date cannot be in the past.")
        return value
