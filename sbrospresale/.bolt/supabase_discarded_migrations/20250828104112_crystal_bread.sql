/*
  # Document Approval RPC Functions

  1. Functions Created
    - `approve_document` - Approves a client document and updates status
    - `reject_document` - Rejects a client document with reason
    - `mark_commissions_paid` - Marks client commissions as paid

  2. Security
    - Functions check for god_admin privileges
    - All actions are logged in audit trail
    - Proper error handling and validation

  3. Functionality
    - Updates client status and timestamps
    - Creates audit log entries
    - Handles commission payment tracking
*/

-- Function to approve a document
CREATE OR REPLACE FUNCTION approve_document(
  p_document_id UUID,
  p_admin_id UUID
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_admin_record RECORD;
  v_client_record RECORD;
BEGIN
  -- Verify admin privileges
  SELECT * INTO v_admin_record
  FROM agents
  WHERE id = p_admin_id
    AND tier = 'god_admin'
    AND is_active = true
    AND (is_deleted = false OR is_deleted IS NULL);

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized: Admin privileges required');
  END IF;

  -- Get client record
  SELECT * INTO v_client_record
  FROM agent_clients
  WHERE id = p_document_id;

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Document not found');
  END IF;

  -- Update client status to approved
  UPDATE agent_clients
  SET 
    status = 'approved',
    rejection_reason = NULL,
    updated_at = NOW()
  WHERE id = p_document_id;

  -- Log the approval action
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
      'approved_at', NOW()
    )
  );

  -- Log admin action
  INSERT INTO admin_logs (
    admin_id,
    action,
    target_id,
    details
  ) VALUES (
    p_admin_id,
    'client_status_change',
    p_document_id,
    json_build_object(
      'client_name', v_client_record.client_name,
      'old_status', v_client_record.status,
      'new_status', 'approved'
    )
  );

  RETURN json_build_object('success', true, 'message', 'Document approved successfully');
END;
$$;

-- Function to reject a document
CREATE OR REPLACE FUNCTION reject_document(
  p_document_id UUID,
  p_admin_id UUID,
  p_reason TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_admin_record RECORD;
  v_client_record RECORD;
BEGIN
  -- Verify admin privileges
  SELECT * INTO v_admin_record
  FROM agents
  WHERE id = p_admin_id
    AND tier = 'god_admin'
    AND is_active = true
    AND (is_deleted = false OR is_deleted IS NULL);

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized: Admin privileges required');
  END IF;

  -- Validate reason
  IF p_reason IS NULL OR trim(p_reason) = '' THEN
    RETURN json_build_object('success', false, 'error', 'Rejection reason is required');
  END IF;

  -- Get client record
  SELECT * INTO v_client_record
  FROM agent_clients
  WHERE id = p_document_id;

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Document not found');
  END IF;

  -- Update client status to rejected
  UPDATE agent_clients
  SET 
    status = 'rejected',
    rejection_reason = p_reason,
    updated_at = NOW()
  WHERE id = p_document_id;

  -- Log the rejection action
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
      'client_name', v_client_record.client_name,
      'admin_name', v_admin_record.name,
      'rejected_at', NOW()
    )
  );

  -- Log admin action
  INSERT INTO admin_logs (
    admin_id,
    action,
    target_id,
    details
  ) VALUES (
    p_admin_id,
    'client_status_change',
    p_document_id,
    json_build_object(
      'client_name', v_client_record.client_name,
      'old_status', v_client_record.status,
      'new_status', 'rejected',
      'reason', p_reason
    )
  );

  RETURN json_build_object('success', true, 'message', 'Document rejected successfully');
END;
$$;

-- Function to mark commissions as paid
CREATE OR REPLACE FUNCTION mark_commissions_paid(
  p_client_id UUID,
  p_transaction_hash TEXT,
  p_admin_id UUID
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_admin_record RECORD;
  v_client_record RECORD;
  v_commission_count INTEGER;
BEGIN
  -- Verify admin privileges
  SELECT * INTO v_admin_record
  FROM agents
  WHERE id = p_admin_id
    AND tier = 'god_admin'
    AND is_active = true
    AND (is_deleted = false OR is_deleted IS NULL);

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Unauthorized: Admin privileges required');
  END IF;

  -- Validate transaction hash
  IF p_transaction_hash IS NULL OR trim(p_transaction_hash) = '' THEN
    RETURN json_build_object('success', false, 'error', 'Transaction hash is required');
  END IF;

  -- Get client record
  SELECT * INTO v_client_record
  FROM agent_clients
  WHERE id = p_client_id;

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Client not found');
  END IF;

  -- Count unpaid commissions for this client
  SELECT COUNT(*) INTO v_commission_count
  FROM agent_commissions
  WHERE client_id = p_client_id AND paid = false;

  IF v_commission_count = 0 THEN
    RETURN json_build_object('success', false, 'error', 'No unpaid commissions found for this client');
  END IF;

  -- Mark all unpaid commissions for this client as paid
  UPDATE agent_commissions
  SET 
    paid = true,
    paid_at = NOW(),
    payment_tx_hash = p_transaction_hash
  WHERE client_id = p_client_id AND paid = false;

  -- Log admin action
  INSERT INTO admin_logs (
    admin_id,
    action,
    target_id,
    details
  ) VALUES (
    p_admin_id,
    'commission_payment',
    p_client_id,
    json_build_object(
      'client_name', v_client_record.client_name,
      'commission_count', v_commission_count,
      'transaction_hash', p_transaction_hash,
      'paid_at', NOW()
    )
  );

  RETURN json_build_object(
    'success', true, 
    'message', format('Successfully marked %s commissions as paid for %s', v_commission_count, v_client_record.client_name)
  );
END;
$$;