-- Drop problematic circular policy
DROP POLICY IF EXISTS admin_read_profiles ON profiles;

-- Add is_admin column to app_metadata approach using a trigger for faster lookup
-- Or we can simply rely on read_own_profile which works fine for regular users

-- For admin panel, the user just needs to read their OWN profile to check is_admin
-- The read_own_profile policy already handles this case

-- Verify: the user reads their own profile, and the is_admin field is returned
-- No additional policy needed for the admin to read their own profile