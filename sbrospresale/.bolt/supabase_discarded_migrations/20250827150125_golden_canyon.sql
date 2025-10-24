/*
  # Add Agent Soft Delete and Admin Logs

  1. Schema Changes
    - Add soft delete columns to `agents` table
    - Create `admin_logs` table for audit trail
    - Create RPC functions for safe agent deletion

  2. New Tables
    - `admin_logs`
      - `id` (uuid, primary key)
      - `created_at` (timestamptz)
      - `admin_id` (uuid) - Reference to admin who performed action
      - `action` (text) - Type of action performed
      - `target_id` (uuid) - ID of affected record
      - `details` (jsonb) - Additional context data

  3. Security
    - Enable RLS on admin_logs table
    - Add policies for admin access only
    - Create RPC functions with proper authorization

  4. Functions
    - `soft_delete_agent` - Safely remove agent with logging
    - `restore_agent` - Restore deleted agent
    - `get_active_agents` - Helper to filter out deleted agents
*/

-- Add soft delete columns to agents table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'agents' AND column_name = 'is_deleted'
  ) THEN
    ALTER TABLE agents ADD COLUMN is_deleted boolean DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'agents' AND column_name = 'deleted_at'
  ) THEN
    ALTER TABLE agents ADD COLUMN deleted_at timestamptz;
  END IF;
END $$;

-- Create admin_logs table for audit trail
CREATE TABLE IF NOT EXISTS admin_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  admin_id uuid NOT NULL REFERENCES agents(id),
  action text NOT NULL,
  target_id uuid,
  details jsonb,
  CONSTRAINT valid_action CHECK (action IN (
    'agent_soft_delete',
    'agent_restore',
    'client_status_change',
    'commission_payment',
    'system_config_change'
  ))
);

-- Enable RLS on admin_logs
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_agents_is_deleted ON agents(is_deleted);
CREATE INDEX IF NOT EXISTS idx_agents_deleted_at ON agents(deleted_at);
CREATE INDEX IF NOT EXISTS idx_admin_logs_admin_id ON admin_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_action ON admin_logs(action);
CREATE INDEX IF NOT EXISTS idx_admin_logs_target_id ON admin_logs(target_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created_at ON admin_logs(created_at DESC);

-- Update existing agents table policies to exclude deleted agents for regular users
-- Drop existing policies first
DROP POLICY IF EXISTS "Public can insert agents" ON agents;
DROP POLICY IF EXISTS "Active agents can read agent data" ON agents;
DROP POLICY IF EXISTS "Agents can update their own data" ON agents;

-- Recreate policies with soft delete logic
CREATE POLICY "Public can insert agents"
  ON agents
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Active agents can read agent data"
  ON agents
  FOR SELECT
  TO public
  USING (is_deleted = false OR is_deleted IS NULL);

CREATE POLICY "Agents can update their own data"
  ON agents
  FOR UPDATE
  TO public
  USING (is_deleted = false OR is_deleted IS NULL)
  WITH CHECK (is_deleted = false OR is_deleted IS NULL);

-- Admin-only policy to see all agents (including deleted)
CREATE POLICY "Admins can see all agents"
  ON agents
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM agents admin_agent 
      WHERE admin_agent.id = auth.uid()::uuid 
      AND admin_agent.tier = 'base_plus_2'
      AND (admin_agent.is_deleted = false OR admin_agent.is_deleted IS NULL)
    )
  );

-- Policies for admin_logs table
CREATE POLICY "Admins can view admin logs"
  ON admin_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM agents admin_agent 
      WHERE admin_agent.id = auth.uid()::uuid 
      AND admin_agent.tier = 'base_plus_2'
      AND (admin_agent.is_deleted = false OR admin_agent.is_deleted IS NULL)
    )
  );

CREATE POLICY "Admins can insert admin logs"
  ON admin_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM agents admin_agent 
      WHERE admin_agent.id = auth.uid()::uuid 
      AND admin_agent.tier = 'base_plus_2'
      AND (admin_agent.is_deleted = false OR admin_agent.is_deleted IS NULL)
    )
  );

-- RPC function to safely soft delete an agent
CREATE OR REPLACE FUNCTION soft_delete_agent(
  p_agent_id uuid,
  p_admin_id uuid
)
RETURNS json AS $$
DECLARE
  target_agent agents%ROWTYPE;
  admin_agent agents%ROWTYPE;
  result json;
BEGIN
  -- Verify admin permissions
  SELECT * INTO admin_agent FROM agents 
  WHERE id = p_admin_id 
  AND tier = 'base_plus_2' 
  AND (is_deleted = false OR is_deleted IS NULL);
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Unauthorized: Admin privileges required'
    );
  END IF;
  
  -- Get target agent details
  SELECT * INTO target_agent FROM agents WHERE id = p_agent_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Agent not found'
    );
  END IF;
  
  -- Prevent admin from deleting themselves
  IF p_agent_id = p_admin_id THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Cannot delete your own account'
    );
  END IF;
  
  -- Check if agent is already deleted
  IF target_agent.is_deleted = true THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Agent is already deleted'
    );
  END IF;
  
  -- Perform soft delete
  UPDATE agents 
  SET 
    is_deleted = true,
    deleted_at = now()
  WHERE id = p_agent_id;
  
  -- Log the action
  INSERT INTO admin_logs (
    admin_id,
    action,
    target_id,
    details
  ) VALUES (
    p_admin_id,
    'agent_soft_delete',
    p_agent_id,
    json_build_object(
      'agent_name', target_agent.name,
      'agent_email', target_agent.email,
      'agent_id', target_agent.agent_id,
      'agent_tier', target_agent.tier,
      'deleted_at', now()
    )
  );
  
  RETURN json_build_object(
    'success', true,
    'message', 'Agent successfully deleted',
    'agent_name', target_agent.name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC function to restore a soft deleted agent
CREATE OR REPLACE FUNCTION restore_agent(
  p_agent_id uuid,
  p_admin_id uuid
)
RETURNS json AS $$
DECLARE
  target_agent agents%ROWTYPE;
  admin_agent agents%ROWTYPE;
  result json;
BEGIN
  -- Verify admin permissions
  SELECT * INTO admin_agent FROM agents 
  WHERE id = p_admin_id 
  AND tier = 'base_plus_2' 
  AND (is_deleted = false OR is_deleted IS NULL);
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Unauthorized: Admin privileges required'
    );
  END IF;
  
  -- Get target agent details (including deleted ones)
  SELECT * INTO target_agent FROM agents WHERE id = p_agent_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Agent not found'
    );
  END IF;
  
  -- Check if agent is not deleted
  IF target_agent.is_deleted = false OR target_agent.is_deleted IS NULL THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Agent is not deleted'
    );
  END IF;
  
  -- Restore agent
  UPDATE agents 
  SET 
    is_deleted = false,
    deleted_at = null
  WHERE id = p_agent_id;
  
  -- Log the action
  INSERT INTO admin_logs (
    admin_id,
    action,
    target_id,
    details
  ) VALUES (
    p_admin_id,
    'agent_restore',
    p_agent_id,
    json_build_object(
      'agent_name', target_agent.name,
      'agent_email', target_agent.email,
      'agent_id', target_agent.agent_id,
      'agent_tier', target_agent.tier,
      'restored_at', now()
    )
  );
  
  RETURN json_build_object(
    'success', true,
    'message', 'Agent successfully restored',
    'agent_name', target_agent.name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to get active agents only
CREATE OR REPLACE FUNCTION get_active_agents()
RETURNS TABLE (
  id uuid,
  agent_id text,
  name text,
  email text,
  phone text,
  tier text,
  parent_agent_id uuid,
  is_active boolean,
  created_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    a.id,
    a.agent_id,
    a.name,
    a.email,
    a.phone,
    a.tier,
    a.parent_agent_id,
    a.is_active,
    a.created_at
  FROM agents a
  WHERE a.is_deleted = false OR a.is_deleted IS NULL
  ORDER BY a.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions on RPC functions
GRANT EXECUTE ON FUNCTION soft_delete_agent(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION restore_agent(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION get_active_agents() TO public;