from datetime import date, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from django.utils import timezone

from .models import NutritionTarget, WeightEntry

ACTIVITY_MULTIPLIERS = {
    "sedentary": 1.2,
    "light": 1.375,
    "moderate": 1.55,
    "active": 1.725,
    "very_active": 1.9,
}

MIN_CALORIES = 1200
MAX_CALORIES = 4000


def calculate_age(birth_date: date, on_date: date) -> int:
    years = on_date.year - birth_date.year
    if (on_date.month, on_date.day) < (birth_date.month, birth_date.day):
        years -= 1
    return max(years, 0)


def _bmr(profile, weight_kg: float, age: int) -> float:
    base = 10 * weight_kg + 6.25 * float(profile.height_cm) - 5 * age
    if profile.sex == "female":
        return base - 161
    if profile.sex == "male":
        return base + 5
    # A neutral midpoint keeps the "prefer not to say" option usable.
    return base - 78


def calculate_targets(profile, weight_kg, goal, on_date: date | None = None) -> dict:
    """Calculate a simple daily calorie and macro target.

    The backend owns this calculation so the frontend never duplicates health
    rules. The result is deliberately conservative and clamped to safe bounds.
    """

    on_date = on_date or date.today()
    weight = float(weight_kg)
    age = calculate_age(profile.birth_date, on_date)
    multiplier = ACTIVITY_MULTIPLIERS.get(profile.activity_level, 1.55)
    maintenance = _bmr(profile, weight, age) * multiplier

    adjustment = 0.0
    if goal is not None:
        difference = float(goal.target_weight_kg) - weight
        if abs(difference) >= 0.2:
            days = max((goal.target_date - on_date).days, 1)
            # 7,700 kcal is roughly one kilogram of body weight.
            adjustment = (difference * 7700) / days
            adjustment = max(-750.0, min(500.0, adjustment))

    calories = max(MIN_CALORIES, min(MAX_CALORIES, round(maintenance + adjustment)))

    protein = max(60.0, min(240.0, weight * 1.6))
    protein = min(protein, (calories * 0.40) / 4)
    fat = max(30.0, (calories * 0.28) / 9)
    fat = min(fat, (calories * 0.40) / 9)
    carbs = max(0.0, (calories - protein * 4 - fat * 9) / 4)

    return {
        "calories_kcal": int(calories),
        "protein_g": round(protein, 1),
        "carbs_g": round(carbs, 1),
        "fat_g": round(fat, 1),
    }


def profile_today(profile) -> date:
    if profile is None:
        return timezone.localdate()
    try:
        return timezone.now().astimezone(ZoneInfo(profile.timezone)).date()
    except (ZoneInfoNotFoundError, ValueError):
        return timezone.localdate()


def latest_weight(user_id) -> WeightEntry | None:
    return WeightEntry.objects.filter(user_id=user_id).order_by("-measured_at", "-created_at").first()


def active_goal(user_id):
    from .models import WeightGoal

    return WeightGoal.objects.filter(user_id=user_id, status=WeightGoal.Status.ACTIVE).order_by(
        "-created_at"
    ).first()


def current_target(user_id, on_date: date) -> NutritionTarget | None:
    target = (
        NutritionTarget.objects.filter(user_id=user_id, effective_from__lte=on_date)
        .order_by("-effective_from")
        .first()
    )
    if target is not None:
        return target
    return NutritionTarget.objects.filter(user_id=user_id).order_by("effective_from").first()


def goal_progress(goal, latest: WeightEntry | None) -> float | None:
    if goal is None or latest is None:
        return None

    start = float(goal.start_weight_kg)
    target = float(goal.target_weight_kg)
    current = float(latest.weight_kg)

    if abs(start - target) < 0.01:
        return 100.0 if abs(current - target) < 0.1 else 0.0

    percent = ((start - current) / (start - target)) * 100
    return round(max(0.0, min(100.0, percent)), 1)


def totals_for(entries) -> dict:
    calories = sum(int(entry.calories_kcal) for entry in entries)
    protein = sum(float(entry.protein_g) for entry in entries)
    carbs = sum(float(entry.carbs_g) for entry in entries)
    fat = sum(float(entry.fat_g) for entry in entries)
    return {
        "calories_kcal": calories,
        "protein_g": round(protein, 1),
        "carbs_g": round(carbs, 1),
        "fat_g": round(fat, 1),
    }


def empty_totals() -> dict:
    return {"calories_kcal": 0, "protein_g": 0.0, "carbs_g": 0.0, "fat_g": 0.0}


def remaining_for(target: NutritionTarget | None, totals: dict) -> dict:
    if target is None:
        return empty_totals()
    return {
        "calories_kcal": int(target.calories_kcal) - int(totals["calories_kcal"]),
        "protein_g": round(float(target.protein_g) - float(totals["protein_g"]), 1),
        "carbs_g": round(float(target.carbs_g) - float(totals["carbs_g"]), 1),
        "fat_g": round(float(target.fat_g) - float(totals["fat_g"]), 1),
    }


def date_range_start(range_value: str, today: date) -> date | None:
    if range_value == "all":
        return None
    if range_value == "90d":
        return today - timedelta(days=90)
    return today - timedelta(days=30)


def weekly_averages(user_id, today: date) -> dict:
    from .models import FoodLogEntry

    start = today - timedelta(days=6)
    entries = list(
        FoodLogEntry.objects.filter(user_id=user_id, log_date__gte=start, log_date__lte=today)
    )
    by_date: dict[date, list] = {}
    for entry in entries:
        by_date.setdefault(entry.log_date, []).append(entry)

    days_logged = len(by_date)
    if days_logged == 0:
        return {"days_logged": 0, "average_calories_kcal": 0.0, "average_protein_g": 0.0}

    calories = sum(int(entry.calories_kcal) for entry in entries) / days_logged
    protein = sum(float(entry.protein_g) for entry in entries) / days_logged
    return {
        "days_logged": days_logged,
        "average_calories_kcal": round(calories, 1),
        "average_protein_g": round(protein, 1),
    }
