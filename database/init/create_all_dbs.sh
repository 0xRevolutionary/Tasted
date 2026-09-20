#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<-EOSQL
    CREATE DATABASE users_db;

    CREATE USER user_management WITH PASSWORD '${USER_MANAGEMENT_PASSWORD}';

    GRANT ALL PRIVILEGES ON DATABASE users_db TO user_management;

    \c users_db

    GRANT ALL ON SCHEMA public TO user_management;

    CREATE DATABASE resto_db;

    CREATE USER resto_manager WITH PASSWORD '${RESTO_MANAGEMENT_PASSWORD}';

    GRANT ALL PRIVILEGES ON DATABASE resto_db TO resto_manager;

    \c resto_db

    GRANT ALL ON SCHEMA public TO resto_manager;
EOSQL
