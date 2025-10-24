/*
  # Fix RLS policies for agent soft delete

  1. Policy Updates
    - Update the "Agents can update their own data" policy to allow soft delete operations
    - Add a new policy specifically for god_admin users to update any agent
    - Ensure god_admin users can perform soft deletes (set is_deleted = true, is_active = false)

  2. Security
    - Maintain existing security for regular agents
    - Allow god_admin tier users to update any agent record
    - Permit soft delete operations (is_deleted = true, is_active = false)
*/

-- Drop existing update policy that's too restrictive
DROP POLICY IF EXISTS "Agents can update their own data" ON public.agents;

-- Create new policy for regular agents to update their own data (excluding soft delete fields)
CREATE POLICY "Agents can update their own data"
  ON public.agents
  FOR UPDATE
  TO public
  USING (id = auth.uid() AND ((is_deleted = false) OR (is_deleted IS NULL)))
  WITH CHECK (
    id = auth.uid() AND 
    ((is_deleted = false) OR (is_deleted IS NULL)) AND
    -- Prevent regular agents from setting soft delete fields
    is_deleted = COALESCE(OLD.is_deleted, false) AND
    deleted_at IS NOT DISTINCT FROM OLD.deleted_at
  );

-- Create new policy for god_admin users to update any agent (including soft deletes)
CREATE POLICY "God admin can update any agent"
  ON public.agents
  FOR UPDATE
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM public.agents admin_agent
      WHERE admin_agent.id = auth.uid() 
      AND admin_agent.tier = 'god_admin'
      AND ((admin_agent.is_deleted = false) OR (admin_agent.is_deleted IS NULL))
      AND admin_agent.is_active = true
    )
  )
  WITH CHECK (true); -- Allow god_admin to set any valid state