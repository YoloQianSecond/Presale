/*
  # Create secure investment insert function

  1. Function Purpose
    - Securely insert investment data with validation
    - Validate access codes server-side
    - Return structured response with success/error status

  2. Security Features
    - Server-side access code validation
    - Input sanitization and validation
    - Structured error responses

  3. Validation Rules
    - Wallet address format validation
    - Amount range validation (minimum $0.1, maximum $1,000,000)
    - Token type validation (USDT or USDC only)
    - Transaction hash format validation
    - Access code validation against predefined list
*/

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS secure_insert_investment(text, numeric, text, text, text);

-- Create the secure insert function
CREATE OR REPLACE FUNCTION secure_insert_investment(
  p_wallet_address text,
  p_amount numeric,
  p_token_type text,
  p_tx_hash text,
  p_access_code text
) RETURNS json AS $$
DECLARE
  valid_access_codes text[] := ARRAY[
    'COCO',
    'SBROS-2024-B3K8',
    'SBROS-2024-C9M2',
    'SBROS-2024-D5N7',
    'SBROS-2024-E1P4',
    'SBROS-2024-F8Q6',
    'SBROS-2024-G4R3',
    'SBROS-2024-H7S1',
    'SBROS-2024-J2T9',
    'SBROS-2024-K6U5',
    'SBROS-2024-L3V8',
    'SBROS-2024-M9W2',
    'SBROS-2024-N5X7',
    'SBROS-2024-P1Y4',
    'SBROS-2024-Q8Z6',
    'SBROS-2024-R4A3',
    'SBROS-2024-S7B1',
    'SBROS-2024-T2C9',
    'SBROS-2024-U6D5',
    'SBROS-2024-V3E8'
  ];
  new_investment_id uuid;
BEGIN
  -- Validate inputs
  IF p_wallet_address IS NULL OR p_wallet_address = '' THEN
    RETURN json_build_object('success', false, 'error', 'Wallet address is required');
  END IF;
  
  IF p_amount IS NULL OR p_amount < 0.1 OR p_amount > 1000000 THEN
    RETURN json_build_object('success', false, 'error', 'Amount must be between $0.1 and $1,000,000');
  END IF;
  
  IF p_token_type IS NULL OR p_token_type NOT IN ('USDT', 'USDC') THEN
    RETURN json_build_object('success', false, 'error', 'Token type must be USDT or USDC');
  END IF;
  
  IF p_tx_hash IS NULL OR p_tx_hash = '' THEN
    RETURN json_build_object('success', false, 'error', 'Transaction hash is required');
  END IF;
  
  IF p_access_code IS NULL OR p_access_code = '' THEN
    RETURN json_build_object('success', false, 'error', 'Access code is required');
  END IF;
  
  -- Validate access code
  IF NOT (UPPER(p_access_code) = ANY(valid_access_codes)) THEN
    RETURN json_build_object('success', false, 'error', 'Invalid access code');
  END IF;
  
  -- Validate wallet address format (basic Ethereum address validation)
  IF NOT (p_wallet_address ~ '^0x[a-fA-F0-9]{40}$') THEN
    RETURN json_build_object('success', false, 'error', 'Invalid wallet address format');
  END IF;
  
  -- Validate transaction hash format (basic Ethereum tx hash validation)
  IF NOT (p_tx_hash ~ '^0x[a-fA-F0-9]{64}$') THEN
    RETURN json_build_object('success', false, 'error', 'Invalid transaction hash format');
  END IF;
  
  -- Check if transaction hash already exists
  IF EXISTS (SELECT 1 FROM investments WHERE tx_hash = p_tx_hash) THEN
    RETURN json_build_object('success', false, 'error', 'Transaction hash already exists');
  END IF;
  
  -- Insert the investment
  INSERT INTO investments (
    wallet_address,
    amount,
    token_type,
    tx_hash,
    created_at,
    updated_at
  ) VALUES (
    p_wallet_address,
    p_amount,
    UPPER(p_token_type),
    p_tx_hash,
    now(),
    now()
  ) RETURNING id INTO new_investment_id;
  
  -- Return success response
  RETURN json_build_object(
    'success', true,
    'message', 'Investment saved successfully',
    'data', json_build_object(
      'id', new_investment_id,
      'wallet_address', p_wallet_address,
      'amount', p_amount,
      'token_type', UPPER(p_token_type),
      'tx_hash', p_tx_hash,
      'access_code', UPPER(p_access_code)
    )
  );
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Database error: ' || SQLERRM
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;