import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
DEBUG = False
ALLOWED_HOSTS = ["localhost", "127.0.0.1", "healthcare-service"]

# DRF imports Django's anonymous-user class, and django.contrib.auth depends on
# contenttypes. No local user records are used for API identity.
INSTALLED_APPS = [
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "rest_framework",
    "health",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.common.CommonMiddleware",
]

ROOT_URLCONF = "config.urls"

WSGI_APPLICATION = "config.wsgi.application"

DB_HOST = os.environ.get("DB_HOST")

if DB_HOST:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": "healthcare_db",
            "USER": "healthcare_manager",
            "PASSWORD": os.environ.get("HEALTHCARE_MANAGEMENT_PASSWORD", ""),
            "HOST": DB_HOST,
            "PORT": os.environ.get("DB_PORT", "5432"),
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",
        }
    }

TIME_ZONE = "UTC"
USE_TZ = True

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "health.authentication.TokenAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.IsAuthenticated",
    ),
    "DEFAULT_RENDERER_CLASSES": (
        "rest_framework.renderers.JSONRenderer",
    ),
    "DEFAULT_PARSER_CLASSES": (
        "rest_framework.parsers.JSONParser",
    ),
    "COERCE_DECIMAL_TO_STRING": False,
    "EXCEPTION_HANDLER": "health.exceptions.healthcare_exception_handler",
}

JWT_SIGNING_KEY = os.environ.get("JWT_SECRET_KEY")
if not JWT_SIGNING_KEY:
    raise ImproperlyConfigured("JWT_SECRET_KEY must be set to a non-empty value")

SIMPLE_JWT = {"SIGNING_KEY": JWT_SIGNING_KEY}
