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

    CREATE DATABASE social_db;

    CREATE USER social_manager WITH PASSWORD '${SOCIAL_MANAGEMENT_PASSWORD}';

    GRANT ALL PRIVILEGES ON DATABASE social_db TO social_manager;

    \c social_db

    GRANT ALL ON SCHEMA public TO social_manager;

    CREATE DATABASE discovery_db;

    CREATE USER discovery_manager WITH PASSWORD '${DISCOVERY_MANAGEMENT_PASSWORD}';

    GRANT ALL PRIVILEGES ON DATABASE discovery_db TO discovery_manager;

    \c discovery_db

    GRANT ALL ON SCHEMA public TO discovery_manager;

    CREATE DATABASE healthcare_db;

    CREATE USER healthcare_manager WITH PASSWORD '${HEALTHCARE_MANAGEMENT_PASSWORD}';

    GRANT ALL PRIVILEGES ON DATABASE healthcare_db TO healthcare_manager;

    \c healthcare_db

    GRANT ALL ON SCHEMA public TO healthcare_manager;
EOSQL
