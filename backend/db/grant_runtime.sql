-- psql -X -v runtime_role=poultrypoint_api -f backend/db/grant_runtime.sql
\set ON_ERROR_STOP on
BEGIN;
\ir restrict_public.sql

SELECT format('GRANT CONNECT ON DATABASE %I TO %I', current_database(), :'runtime_role') \gexec
GRANT USAGE ON SCHEMA public TO :"runtime_role";

GRANT SELECT ON TABLE public.users TO :"runtime_role";
GRANT INSERT (full_name, birthdate, location, farm_name, farm_address, house_count, cage_count, preferred_language, email, phone_number, password_hash),
      UPDATE (full_name, birthdate, location, farm_name, farm_address, house_count, cage_count, preferred_language, password_hash)
      ON TABLE public.users TO :"runtime_role";
GRANT USAGE ON SEQUENCE public.users_id_seq TO :"runtime_role";
GRANT SELECT, INSERT, DELETE ON TABLE public.account_sessions TO :"runtime_role";
COMMIT;
