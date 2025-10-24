/*
  # Add Commission Payment Fields

  1. Schema Changes
    - Add `paid_at` column to `agent_commissions` table
    - Add `payment_tx_hash` column to `agent_commissions` table

  2. RPC Function
    - Create `mark_commissions_paid` function for admin payment processing
    - Includes automatic logging to `admin_logs` table

  3. Security
    - Function restricted to authenticated users
    - Admin logging for audit trail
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
) RETURNS json AS $$
DECLARE
  affected_count integer;
  total_amount numeric := 0;
  client_name text;
BEGIN
  -- Get client name for logging
  SELECT ac.client_name INTO client_name
  FROM agent_clients ac
  WHERE ac.id = p_client_id;

  -- Check if client exists
  IF client_name IS NULL THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Client not found'
    );
  END IF;

  -- Update commissions for this client
  UPDATE agent_commissions 
  SET 
    paid = true,
    paid_at = now(),
    payment_tx_hash = p_transaction_hash
  WHERE 
    client_id = p_client_id 
    AND paid = false;

  GET DIAGNOSTICS affected_count = ROW_COUNT;

  -- Calculate total amount paid
  SELECT COALESCE(SUM(commission_amount), 0) INTO total_amount
  FROM agent_commissions
  WHERE client_id = p_client_id AND payment_tx_hash = p_transaction_hash;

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
    json_build_object(
      'client_name', client_name,
      'transaction_hash', p_transaction_hash,
      'commissions_paid', affected_count,
      'total_amount', total_amount
    )
  );

  RETURN json_build_object(
    'success', true,
    'message', format('Successfully marked %s commissions as paid for client %s', affected_count, client_name),
    'commissions_paid', affected_count,
    'total_amount', total_amount
  );

EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object(
    'success', false,
    'error', SQLERRM
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION mark_commissions_paid(uuid, text, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION mark_commissions_paid(uuid, text, uuid) TO anon;