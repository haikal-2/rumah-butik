/*
# Fix SECURITY DEFINER function permissions

1. Security Changes
- Revoke EXECUTE on `handle_new_user()` from `anon` and `authenticated` roles.
- The function is a SECURITY DEFINER trigger function that auto-creates a profile row
  when a new user signs up. It should ONLY be invoked by the `on_auth_user_created`
  trigger on the `auth.users` table, never via the REST API (`/rest/v1/rpc/handle_new_user`).
- Granting EXECUTE to anon/authenticated would allow any caller (including unauthenticated
  requests) to invoke the function directly, which is unnecessary and a security risk.

2. Important Notes
- The trigger on `auth.users` still works because trigger functions execute with the
  privileges of the table owner, not the calling role.
- No application code changes are needed — the frontend never calls this function directly.
*/

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;
