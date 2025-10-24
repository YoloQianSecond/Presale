/*
  # Fix approve_document RPC function

  This migration creates/replaces the approve_document function to ensure it properly:
  1. Validates admin privileges (god_admin tier)
  2. Updates the client status to 'approved'
  3. Clears any rejection reason
  4. Updates the updated_at timestamp
  5. Creates audit log entry
  6. Returns proper success response

  ## Security
  - Validates admin has god_admin tier and is active
  - Uses proper error handling
  - Creates audit trail
*/

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS approve_document(uuid, uuid);

-- Create the approve_document function
CREATE OR REPLACE FUNCTION approve_document(
  p_document_id uuid,
  p_admin_id uuid
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_admin_record agents%ROWTYPE;
  v_client_record agent_clients%ROWTYPE;
BEGIN
  -- Validate admin privileges
  SELECT * INTO v_admin_record
  FROM agents
  WHERE id = p_admin_id
    AND tier = 'god_admin'
    AND is_active = true
    AND (is_deleted = false OR is_deleted IS NULL);

  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Unauthorized: Admin privileges required'
    );
  END IF;

  -- Get the client record
  SELECT * INTO v_client_record
  FROM agent_clients
  WHERE id = p_document_id;

  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Client document not found'
    );
  END IF;

  -- Update the client status to approved
  UPDATE agent_clients
  SET 
    status = 'approved',
    rejection_reason = NULL,
    updated_at = now()
  WHERE id = p_document_id;

  -- Create audit log entry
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
      'client_name', v_client_record.client_name,
      'admin_name', v_admin_record.name,
      'previous_status', v_client_record.status
    )
  );

  -- Return success
  RETURN json_build_object(
    'success', true,
    'message', 'Document approved successfully'
  );

EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Database error: ' || SQLERRM
    );
END;
$$;