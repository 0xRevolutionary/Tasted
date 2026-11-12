#!/bin/sh
set -e

if [ "${SKIP_MIGRATE:-0}" != "1" ]; then
    python manage.py migrate
fi

if [ "$#" -gt 0 ]; then
    exec "$@"
fi

exec python manage.py runserver 0.0.0.0:11000
