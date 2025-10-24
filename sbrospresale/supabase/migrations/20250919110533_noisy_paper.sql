/*
  # Create secure investment insertion function

  1. New Functions
    - `secure_insert_investment` - Securely inserts investment records with validation
    - Validates wallet address format
    - Validates amount range
    - Validates token type
    - Validates access code
    - Prevents duplicate transaction hashes

  2. Security
    - Input validation and sanitization
    - Access code verification
    - Duplicate prevention
    - Error handling

  3. Returns
    - Success/error status with descriptive messages
*/

-- Create the secure investment insertion function
CREATE OR REPLACE FUNCTION secure_insert_investment(
  p_wallet_address TEXT,
  p_amount NUMERIC,
  p_token_type TEXT,
  p_tx_hash TEXT,
  p_access_code TEXT
) RETURNS JSON AS $$
DECLARE
  v_valid_codes TEXT[] := ARRAY[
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
  v_investment_id UUID;
  v_existing_tx TEXT;
BEGIN
  -- Validate wallet address format (Ethereum address: 0x followed by 40 hex characters)
  IF p_wallet_address IS NULL OR NOT p_wallet_address ~ '^0x[a-fA-F0-9]{40}$' THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Invalid wallet address format',
      'code', 'INVALID_WALLET_ADDRESS'
    );
  END IF;

  -- Validate amount (minimum 0.1, maximum 1,000,000)
  IF p_amount IS NULL OR p_amount < 0.1 OR p_amount > 1000000 THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Investment amount must be between $0.1 and $1,000,000',
      'code', 'INVALID_AMOUNT'
    );
  END IF;

  -- Validate token type
  IF p_token_type IS NULL OR p_token_type NOT IN ('USDT', 'USDC') THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Token type must be USDT or USDC',
      'code', 'INVALID_TOKEN_TYPE'
    );
  END IF;

  -- Validate transaction hash format (0x followed by 64 hex characters)
  IF p_tx_hash IS NULL OR NOT p_tx_hash ~ '^0x[a-fA-F0-9]{64}$' THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Invalid transaction hash format',
      'code', 'INVALID_TX_HASH'
    );
  END IF;

  -- Validate access code
  IF p_access_code IS NULL OR NOT p_access_code = ANY(v_valid_codes) THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Invalid access code',
      'code', 'INVALID_ACCESS_CODE'
    );
  END IF;

  -- Check for duplicate transaction hash
  SELECT tx_hash INTO v_existing_tx
  FROM investments
  WHERE tx_hash = p_tx_hash;

  IF v_existing_tx IS NOT NULL THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Transaction hash already exists',
      'code', 'DUPLICATE_TRANSACTION'
    );
  END IF;

  -- Insert the investment record
  INSERT INTO investments (
    wallet_address,
    amount,
    token_type,
    tx_hash,
    created_at,
    updated_at
  ) VALUES (
    LOWER(p_wallet_address), -- Store wallet address in lowercase for consistency
    p_amount,
    UPPER(p_token_type), -- Store token type in uppercase for consistency
    LOWER(p_tx_hash), -- Store tx hash in lowercase for consistency
    NOW(),
    NOW()
  ) RETURNING id INTO v_investment_id;

  -- Return success response
  RETURN json_build_object(
    'success', true,
    'message', 'Investment recorded successfully',
    'data', json_build_object(
      'investment_id', v_investment_id,
      'wallet_address', LOWER(p_wallet_address),
      'amount', p_amount,
      'token_type', UPPER(p_token_type),
      'tx_hash', LOWER(p_tx_hash)
    )
  );

EXCEPTION
  WHEN OTHERS THEN
    -- Handle any unexpected errors
    RETURN json_build_object(
      'success', false,
      'error', 'An unexpected error occurred while processing your investment',
      'code', 'INTERNAL_ERROR',
      'details', SQLERRM
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION secure_insert_investment(TEXT, NUMERIC, TEXT, TEXT, TEXT) TO authenticated;

-- Grant execute permission to anonymous users (for public access)
GRANT EXECUTE ON FUNCTION secure_insert_investment(TEXT, NUMERIC, TEXT, TEXT, TEXT) TO anon;

-- Create an index on tx_hash for faster duplicate checking
CREATE INDEX IF NOT EXISTS idx_investments_tx_hash_lookup ON investments(tx_hash);

-- Create an index on wallet_address for faster queries
CREATE INDEX IF NOT EXISTS idx_investments_wallet_lookup ON investments(wallet_address);

-- Create an index on created_at for faster time-based queries
CREATE INDEX IF NOT EXISTS idx_investments_created_at_lookup ON investments(created_at DESC);