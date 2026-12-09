-- Run inside a transaction as the owner of the dedicated PoultryPoint database.
SELECT format('REVOKE CONNECT, TEMPORARY ON DATABASE %I FROM PUBLIC', current_database()) \gexec
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON TABLE public.users, public.account_sessions, public.alembic_version, public.telemetry_readings FROM PUBLIC;
REVOKE ALL ON SEQUENCE public.users_id_seq, public.telemetry_readings_id_seq FROM PUBLIC;
