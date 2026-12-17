-- PostgreSQL runs this once on an empty volume. Use psql quoting for passwords.

\getenv password USER_MANAGEMENT_PASSWORD
CREATE ROLE user_management LOGIN PASSWORD :'password';
CREATE DATABASE users_db OWNER user_management;

\getenv password RESTO_MANAGEMENT_PASSWORD
CREATE ROLE resto_manager LOGIN PASSWORD :'password';
CREATE DATABASE resto_db OWNER resto_manager;

\getenv password SOCIAL_MANAGEMENT_PASSWORD
CREATE ROLE social_manager LOGIN PASSWORD :'password';
CREATE DATABASE social_db OWNER social_manager;

\getenv password DISCOVERY_MANAGEMENT_PASSWORD
CREATE ROLE discovery_manager LOGIN PASSWORD :'password';
CREATE DATABASE discovery_db OWNER discovery_manager;

\getenv password HEALTHCARE_MANAGEMENT_PASSWORD
CREATE ROLE healthcare_manager LOGIN PASSWORD :'password';
CREATE DATABASE healthcare_db OWNER healthcare_manager;
