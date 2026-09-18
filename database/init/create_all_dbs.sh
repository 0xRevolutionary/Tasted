#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<-EOSQL
    CREATE DATABASE users_db;

    CREATE USER user_management WITH PASSWORD '${USER_MANAGEMENT_PASSWORD}';

    GRANT ALL PRIVILEGES ON DATABASE users_db TO user_management;

    \c users_db

    GRANT ALL ON SCHEMA public TO user_management;
EOSQL
