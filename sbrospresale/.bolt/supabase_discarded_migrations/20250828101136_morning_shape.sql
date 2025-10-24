/*
  # Add Commission Payment Fields

  1. Schema Changes
    - Add `paid_at` column to `agent_commissions` table
    - Add `payment_tx_hash` column to `agent_commissions` table

  2. RPC Function
    - Create `mark_commissions_paid` function to handle payment processing
    - Updates commission records and logs admin actions

  3. Security
    - Function requires admin authentication
    - Logs all payment actions for audit trail
*/

-- Add new columns to agent_commissions table
ALTER TABLE agent_commissions 
ADD COLUMN IF NOT EXISTS paid_at timestamptz DEFAULT NULL,
ADD COLUMN IF NOT EXISTS payment_tx_hash text DEFAULT NULL;

-- Create RPC function to mark commissions as paid
CREATE OR REPLACE FUNCTION mark_commissions_paid(
  p_client_id uuid,
  p_transaction_hash text,
  p_admin_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_commission_count integer;
  v_total_amount numeric;
  v_client_name text;
  v_admin_name text;
BEGIN
  -- Verify admin exists and has god_admin tier
  SELECT name INTO v_admin_name
  FROM agents 
  WHERE id = p_admin_id 
    AND tier = 'god_admin' 
    AND is_active = true 
    AND (is_deleted = false OR is_deleted IS NULL);
  
  IF v_admin_name IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Admin not found or insufficient permissions'
    );
  END IF;

  -- Get client name for logging
  SELECT client_name INTO v_client_name
  FROM agent_clients
  WHERE id = p_client_id;

  IF v_client_name IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Client not found'
    );
  END IF;

  -- Count unpaid commissions and calculate total
  SELECT COUNT(*), COALESCE(SUM(commission_amount), 0)
  INTO v_commission_count, v_total_amount
  FROM agent_commissions
  WHERE client_id = p_client_id AND paid = false;

  IF v_commission_count = 0 THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'No unpaid commissions found for this client'
    );
  END IF;

  -- Update all unpaid commissions for this client
  UPDATE agent_commissions
  SET 
    paid = true,
    paid_at = now(),
    payment_tx_hash = p_transaction_hash
  WHERE client_id = p_client_id AND paid = false;

  -- Log the admin action
  INSERT INTO admin_logs (
    admin_id,
    action,
    target_id,
    details
  ) VALUES (
    p_admin_id,
    'commission_payment',
    p_client_id,
    jsonb_build_object(
      'client_name', v_client_name,
      'admin_name', v_admin_name,
      'transaction_hash', p_transaction_hash,
      'commission_count', v_commission_count,
      'total_amount', v_total_amount
    )
  );

  RETURN jsonb_build_object(
    'success', true,
    'message', format('Successfully marked %s commissions as paid for client %s', v_commission_count, v_client_name),
    'commission_count', v_commission_count,
    'total_amount', v_total_amount
  );
END;
$$;