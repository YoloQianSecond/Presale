/*
  # Fix access code handling in secure_insert_investment function

  1. Updates
    - Fix the secure_insert_investment function to properly handle access_code parameter
    - Ensure access_code is properly inserted into the investments table
    - Add proper validation for access codes

  2. Security
    - Server-side validation of access codes
    - Prevents invalid access codes from being stored
*/

-- Drop the existing function if it exists
DROP FUNCTION IF EXISTS secure_insert_investment(text, numeric, text, text, text);

-- Create the updated function with proper access code handling
CREATE OR REPLACE FUNCTION secure_insert_investment(
  p_wallet_address text,
  p_amount numeric,
  p_token_type text,
  p_tx_hash text,
  p_access_code text
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  valid_codes text[] := ARRAY[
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
  result_record record;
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
  IF NOT (UPPER(p_access_code) = ANY(valid_codes)) THEN
    RAISE EXCEPTION 'Invalid access code provided';
  END IF;
  
  -- Insert the investment record with access code
  INSERT INTO investments (
    wallet_address,
    amount,
    token_type,
    tx_hash,
    access_code,
    created_at,
    updated_at
  ) VALUES (
    p_wallet_address,
    p_amount,
    p_token_type,
    p_tx_hash,
    UPPER(p_access_code),
    NOW(),
    NOW()
  )
  RETURNING * INTO result_record;
  
  -- Return success response with the inserted record
  RETURN json_build_object(
    'success', true,
    'message', 'Investment recorded successfully',
    'data', json_build_object(
      'id', result_record.id,
      'wallet_address', result_record.wallet_address,
      'amount', result_record.amount,
      'token_type', result_record.token_type,
      'tx_hash', result_record.tx_hash,
      'access_code', result_record.access_code,
      'created_at', result_record.created_at
    )
  );
  
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'Transaction hash already exists';
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Failed to record investment: %', SQLERRM;
END;
$$;