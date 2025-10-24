/*
  # Create secure investment insert function

  1. New Functions
    - `secure_insert_investment` - Securely inserts investment data with validation
  
  2. Security
    - Server-side validation of access codes
    - Input sanitization and validation
    - Proper error handling
  
  3. Validation
    - Validates wallet address format
    - Validates investment amount range
    - Validates token type (USDT/USDC only)
    - Validates access code against predefined list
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
    RAISE EXCEPTION 'Wallet address is required';
  END IF;
  
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be greater than 0';
  END IF;
  
  IF p_token_type IS NULL OR p_token_type NOT IN ('USDT', 'USDC') THEN
    RAISE EXCEPTION 'Token type must be USDT or USDC';
  END IF;
  
  IF p_tx_hash IS NULL OR p_tx_hash = '' THEN
    RAISE EXCEPTION 'Transaction hash is required';
  END IF;
  
  IF p_access_code IS NULL OR p_access_code = '' THEN
    RAISE EXCEPTION 'Access code is required';
  END IF;
  
  -- Validate access code
  IF NOT (UPPER(p_access_code) = ANY(valid_access_codes)) THEN
    RAISE EXCEPTION 'Invalid access code';
  END IF;
  
  -- Validate wallet address format (basic Ethereum address check)
  IF NOT (p_wallet_address ~ '^0x[a-fA-F0-9]{40}$') THEN
    RAISE EXCEPTION 'Invalid wallet address format';
  END IF;
  
  -- Validate transaction hash format
  IF NOT (p_tx_hash ~ '^0x[a-fA-F0-9]{64}$') THEN
    RAISE EXCEPTION 'Invalid transaction hash format';
  END IF;
  
  -- Insert the investment
  INSERT INTO investments (
    wallet_address,
    amount,
    token_type,
    tx_hash,
    access_code,
    created_at,
    updated_at
  ) VALUES (
    LOWER(p_wallet_address),
    p_amount,
    UPPER(p_token_type),
    LOWER(p_tx_hash),
    UPPER(p_access_code),
    NOW(),
    NOW()
  ) RETURNING id INTO new_investment_id;
  
  -- Return success response
  RETURN json_build_object(
    'success', true,
    'investment_id', new_investment_id,
    'wallet_address', LOWER(p_wallet_address),
    'amount', p_amount,
    'token_type', UPPER(p_token_type),
    'tx_hash', LOWER(p_tx_hash),
    'access_code', UPPER(p_access_code),
    'message', 'Investment saved successfully'
  );
  
EXCEPTION
  WHEN OTHERS THEN
    -- Return error response
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to save investment'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;