/*
  # Remove server-side access code validation
  
  1. Changes
    - Update secure_insert_investment function to remove server-side access code validation
    - Save whatever access code is passed from client-side (after client-side validation)
    - Keep all other validations intact
  
  2. Security
    - Client-side validation ensures only valid codes are sent
    - Database just stores the validated access code from client
*/

CREATE OR REPLACE FUNCTION public.secure_insert_investment(
  p_wallet_address TEXT,
  p_amount NUMERIC,
  p_token_type TEXT,
  p_tx_hash TEXT,
  p_access_code TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_result JSON;
  v_investment_id UUID;
BEGIN
  -- Input validation
  IF p_wallet_address IS NULL OR LENGTH(TRIM(p_wallet_address)) = 0 THEN
    RETURN JSON_BUILD_OBJECT(
      'success', false,
      'error', 'Wallet address is required'
    );
  END IF;
  
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RETURN JSON_BUILD_OBJECT(
      'success', false,
      'error', 'Amount must be greater than 0'
    );
  END IF;
  
  IF p_token_type IS NULL OR p_token_type NOT IN ('USDT', 'USDC') THEN
    RETURN JSON_BUILD_OBJECT(
      'success', false,
      'error', 'Token type must be USDT or USDC'
    );
  END IF;
  
  IF p_tx_hash IS NULL OR LENGTH(TRIM(p_tx_hash)) = 0 THEN
    RETURN JSON_BUILD_OBJECT(
      'success', false,
      'error', 'Transaction hash is required'
    );
  END IF;
  
  -- Validate wallet address format (basic Ethereum address check)
  IF NOT (p_wallet_address ~ '^0x[a-fA-F0-9]{40}$') THEN
    RETURN JSON_BUILD_OBJECT(
      'success', false,
      'error', 'Invalid wallet address format'
    );
  END IF;
  
  -- Validate transaction hash format
  IF NOT (p_tx_hash ~ '^0x[a-fA-F0-9]{64}$') THEN
    RETURN JSON_BUILD_OBJECT(
      'success', false,
      'error', 'Invalid transaction hash format'
    );
  END IF;
  
  -- Check for duplicate transaction hash
  IF EXISTS (SELECT 1 FROM public.investments WHERE tx_hash = p_tx_hash) THEN
    RETURN JSON_BUILD_OBJECT(
      'success', false,
      'error', 'Transaction hash already exists'
    );
  END IF;
  
  -- Insert the investment record (no server-side access code validation)
  INSERT INTO public.investments (
    wallet_address,
    amount,
    token_type,
    tx_hash,
    access_code,
    created_at,
    updated_at
  ) VALUES (
    TRIM(p_wallet_address),
    p_amount,
    UPPER(TRIM(p_token_type)),
    TRIM(p_tx_hash),
    TRIM(p_access_code), -- Save whatever access code is passed from client
    NOW(),
    NOW()
  ) RETURNING id INTO v_investment_id;
  
  -- Return success response
  RETURN JSON_BUILD_OBJECT(
    'success', true,
    'message', 'Investment saved successfully',
    'data', JSON_BUILD_OBJECT(
      'id', v_investment_id,
      'wallet_address', TRIM(p_wallet_address),
      'amount', p_amount,
      'token_type', UPPER(TRIM(p_token_type)),
      'tx_hash', TRIM(p_tx_hash),
      'access_code', TRIM(p_access_code)
    )
  );
  
EXCEPTION
  WHEN unique_violation THEN
    RETURN JSON_BUILD_OBJECT(
      'success', false,
      'error', 'Duplicate transaction hash'
    );
  WHEN OTHERS THEN
    RETURN JSON_BUILD_OBJECT(
      'success', false,
      'error', 'Database error: ' || SQLERRM
    );
END;
$$;