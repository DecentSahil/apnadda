-- ApnaDda Multi-Service PostgreSQL Initialization Script
CREATE DATABASE apnadda_auth;
CREATE DATABASE apnadda_user;
CREATE DATABASE apnadda_seller;
CREATE DATABASE apnadda_catalog;
CREATE DATABASE apnadda_inventory;
CREATE DATABASE apnadda_cart;
CREATE DATABASE apnadda_order;
CREATE DATABASE apnadda_payment;
CREATE DATABASE apnadda_notification;
CREATE DATABASE apnadda_admin;

GRANT ALL PRIVILEGES ON DATABASE apnadda_auth TO postgres;
GRANT ALL PRIVILEGES ON DATABASE apnadda_user TO postgres;
GRANT ALL PRIVILEGES ON DATABASE apnadda_seller TO postgres;
GRANT ALL PRIVILEGES ON DATABASE apnadda_catalog TO postgres;
GRANT ALL PRIVILEGES ON DATABASE apnadda_inventory TO postgres;
GRANT ALL PRIVILEGES ON DATABASE apnadda_cart TO postgres;
GRANT ALL PRIVILEGES ON DATABASE apnadda_order TO postgres;
GRANT ALL PRIVILEGES ON DATABASE apnadda_payment TO postgres;
GRANT ALL PRIVILEGES ON DATABASE apnadda_notification TO postgres;
GRANT ALL PRIVILEGES ON DATABASE apnadda_admin TO postgres;
