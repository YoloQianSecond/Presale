/*
  # Add Document Management System

  1. Schema Changes
    - Add rejection_reason and updated_at to agent_clients table
    - Create document_audit_logs table for audit trail
    - Create RPC functions for document approval workflow

  2. New Tables
    - `document_audit_logs`
      - `id` (uuid, primary key)
      - `created_at` (timestamptz)
      - `document_id` (uuid) - Reference to agent_clients record
      - `action` (text) - Type of action: uploaded, approved, rejected, resubmitted
      - `actor_id` (uuid) - Reference to agent who performed action
      - `reason` (text) - For rejections
      - `details` (jsonb) - Additional context data

  3. Security
    - Enable RLS on document_audit_logs table
    - Add policies for admin and agent access
    - Create RPC functions with proper authorization

  4. Functions
    - `approve_document` - Admin approves document
    - `reject_document` - Admin rejects document with reason
*/

-- Add rejection_reason and updated_at to agent_clients table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'agent_clients' AND column_name = 'rejection_reason'
  ) THEN
    ALTER TABLE agent_clients ADD COLUMN rejection_reason text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'agent_clients' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE agent_clients ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Create document_audit_logs table
CREATE TABLE IF NOT EXISTS document_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  document_id uuid NOT NULL REFERENCES agent_clients(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('uploaded', 'approved', 'rejected', 'resubmitted')),
  actor_id uuid REFERENCES agents(id), -- Agent who uploaded, or Admin who approved/rejected
  reason text, -- For rejections
  details jsonb -- Optional: for additional context
);

-- Enable RLS on document_audit_logs
ALTER TABLE document_audit_logs ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_agent_clients_updated_at ON agent_clients(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_document_audit_logs_document_id ON document_audit_logs(document_id);
CREATE INDEX IF NOT EXISTS idx_document_audit_logs_action ON document_audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_document_audit_logs_created_at ON document_audit_logs(created_at DESC);

-- Policies for document_audit_logs table
-- Admins can view all document audit logs
CREATE POLICY "Admins can view all document audit logs"
  ON document_audit_logs
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM agents admin_agent
      WHERE admin_agent.id = auth.uid()::uuid
      AND admin_agent.tier = 'base_plus_2'
      AND (admin_agent.is_deleted = false OR admin_agent.is_deleted IS NULL)
    )
  );

-- Agents can view their client's document audit logs
CREATE POLICY "Agents can view their client's document audit logs"
  ON document_audit_logs
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM agent_clients ac
      WHERE ac.id = document_audit_logs.document_id
      AND ac.agent_id = auth.uid()::uuid
    )
  );

-- Public can insert document audit logs (for agent uploads)
CREATE POLICY "Public can insert document audit logs"
  ON document_audit_logs
  FOR INSERT
  TO public
  WITH CHECK (true);

-- RPC function to approve a document
CREATE OR REPLACE FUNCTION approve_document(
  p_document_id uuid,
  p_admin_id uuid
)
RETURNS json AS $$
DECLARE
  admin_agent agents%ROWTYPE;
  client_doc agent_clients%ROWTYPE;
BEGIN
  -- Verify admin permissions
  SELECT * INTO admin_agent FROM agents
  WHERE id = p_admin_id
  AND tier = 'base_plus_2' -- Only base_plus_2 can approve
  AND (is_deleted = false OR is_deleted IS NULL);

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized: Admin privileges required');
  END IF;

  -- Get client document
  SELECT * INTO client_doc FROM agent_clients WHERE id = p_document_id;

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Document not found');
  END IF;

  -- Update document status
  UPDATE agent_clients
  SET
    status = 'approved',
    rejection_reason = NULL,
    updated_at = now()
  WHERE id = p_document_id;

  -- Log the action
  INSERT INTO document_audit_logs (
    document_id,
    action,
    actor_id,
    details
  ) VALUES (
    p_document_id,
    'approved',
    p_admin_id,
    json_build_object(
      'client_name', client_doc.client_name,
      'admin_name', admin_agent.name
    )
  );

  RETURN json_build_object('success', true, 'message', 'Document approved successfully');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC function to reject a document
CREATE OR REPLACE FUNCTION reject_document(
  p_document_id uuid,
  p_admin_id uuid,
  p_reason text
)
RETURNS json AS $$
DECLARE
  admin_agent agents%ROWTYPE;
  client_doc agent_clients%ROWTYPE;
BEGIN
  -- Verify admin permissions
  SELECT * INTO admin_agent FROM agents
  WHERE id = p_admin_id
  AND tier = 'base_plus_2' -- Only base_plus_2 can reject
  AND (is_deleted = false OR is_deleted IS NULL);

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized: Admin privileges required');
  END IF;

  -- Validate reason
  IF p_reason IS NULL OR TRIM(p_reason) = '' THEN
    RETURN json_build_object('success', false, 'error', 'Rejection reason is mandatory');
  END IF;

  -- Get client document
  SELECT * INTO client_doc FROM agent_clients WHERE id = p_document_id;

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Document not found');
  END IF;

  -- Update document status
  UPDATE agent_clients
  SET
    status = 'rejected',
    rejection_reason = p_reason,
    updated_at = now()
  WHERE id = p_document_id;

  -- Log the action
  INSERT INTO document_audit_logs (
    document_id,
    action,
    actor_id,
    reason,
    details
  ) VALUES (
    p_document_id,
    'rejected',
    p_admin_id,
    p_reason,
    json_build_object(
      'client_name', client_doc.client_name,
      'admin_name', admin_agent.name
    )
  );

  RETURN json_build_object('success', true, 'message', 'Document rejected successfully');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions on new RPC functions
GRANT EXECUTE ON FUNCTION approve_document(uuid, uuid) TO public;
GRANT EXECUTE ON FUNCTION reject_document(uuid, uuid, text) TO public;