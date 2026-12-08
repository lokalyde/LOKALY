-- PROJ-1 QA BUG-2 (follow-up): per-schema default privileges cannot remove a
-- privilege that the global default grants (PostgreSQL rule), so the
-- "in schema private ... revoke execute from public" line was a no-op.
-- Revoke globally for functions created by postgres: every function must be
-- granted explicitly (as private.is_admin() already is).
alter default privileges for role postgres revoke execute on functions from public;
