-- PROJ-1 QA BUG-1/BUG-2: finish "deny by default".
-- The first security migration only revoked select/insert/update/delete. Supabase's
-- defaults also hand anon/authenticated TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on
-- new tables and UPDATE on new sequences. TRUNCATE ignores Row Level Security.
-- (Version number assigned by Supabase on apply; independent of advisor_fixes.)

-- Future objects created by postgres in "public"
alter default privileges for role postgres in schema public
  revoke truncate, references, trigger, maintain on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke update on sequences from anon, authenticated;

-- Existing objects
revoke truncate, references, trigger, maintain on all tables in schema public from anon, authenticated;
revoke update on all sequences in schema public from anon, authenticated;

-- Helper functions in "private": nobody may call them unless granted explicitly
revoke all on function private.set_updated_at() from public;
alter default privileges for role postgres in schema private
  revoke execute on functions from public;
