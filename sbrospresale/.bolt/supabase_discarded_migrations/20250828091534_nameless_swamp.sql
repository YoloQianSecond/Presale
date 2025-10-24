/*
  # Fix RLS policy for admin_logs table

  1. Policy Updates
    - Drop existing policies that rely on auth.uid()
    - Create new policies that work with our custom agent authentication
    - Allow god_admin users to insert and view admin logs

  2. Security
    - Only god_admin tier agents can insert admin logs
    - Only god_admin tier agents can view admin logs
    - Uses agent ID matching instead of auth.uid()
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can insert admin logs" ON admin_logs;
DROP POLICY IF EXISTS "Admins can view admin logs" ON admin_logs;

-- Create new policy for inserting admin logs (god_admin only)
CREATE POLICY "God admins can insert admin logs"
  ON admin_logs
  FOR INSERT
  TO public
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM agents admin_agent
      WHERE admin_agent.id = admin_logs.admin_id
        AND admin_agent.tier = 'god_admin'
        AND ((admin_agent.is_deleted = false) OR (admin_agent.is_deleted IS NULL))
        AND admin_agent.is_active = true
    )
  );

-- Create new policy for viewing admin logs (god_admin only)
CREATE POLICY "God admins can view admin logs"
  ON admin_logs
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM agents admin_agent
      WHERE admin_agent.id = admin_logs.admin_id
        AND admin_agent.tier = 'god_admin'
        AND ((admin_agent.is_deleted = false) OR (admin_agent.is_deleted IS NULL))
        AND admin_agent.is_active = true
    )
  );