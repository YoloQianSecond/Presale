/*
  # Add access_code column to investments table

  1. Schema Changes
    - Add `access_code` column to `investments` table
    - Column type: TEXT (nullable)
    - Stores the access code used during investment

  2. Function Updates
    - Update `secure_insert_investment` RPC function
    - Add `p_access_code` parameter
    - Include access code in INSERT statement
    - Maintain all existing validation and security features

  3. Security
    - Access code is stored for record keeping
    - No additional RLS policies needed (inherits from table)
*/

-- Add access_code column to investments table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'investments' AND column_name = 'access_code'
  ) THEN
    ALTER TABLE public.investments ADD COLUMN access_code TEXT;
  END IF;
END $$;

-- Update the secure_insert_investment function to include access_code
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
    RETURN JSON_BUILD_OBJECT('success', false, 'error', 'Wallet address is required');
  END IF;
  
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RETURN JSON_BUILD_OBJECT('success', false, 'error', 'Amount must be greater than 0');
  END IF;
  
  IF p_token_type IS NULL OR p_token_type NOT IN ('USDT', 'USDC') THEN
    RETURN JSON_BUILD_OBJECT('success', false, 'error', 'Token type must be USDT or USDC');
  END IF;
  
  IF p_tx_hash IS NULL OR LENGTH(TRIM(p_tx_hash)) = 0 THEN
    RETURN JSON_BUILD_OBJECT('success', false, 'error', 'Transaction hash is required');
  END IF;
  
  -- Validate transaction hash format (should be 0x followed by 64 hex characters)
  IF NOT p_tx_hash ~ '^0x[a-fA-F0-9]{64}$' THEN
    RETURN JSON_BUILD_OBJECT('success', false, 'error', 'Invalid transaction hash format');
  END IF;
  
  -- Validate wallet address format (should be 0x followed by 40 hex characters)
  IF NOT p_wallet_address ~ '^0x[a-fA-F0-9]{40}$' THEN
    RETURN JSON_BUILD_OBJECT('success', false, 'error', 'Invalid wallet address format');
  END IF;
  
  -- Server-side access code validation
  IF p_access_code IS NOT NULL AND p_access_code NOT IN (
    'COCO',
    'SBROS-2024-B3K8', 'SBROS-2024-C9M2', 'SBROS-2024-D5N7', 'SBROS-2024-E1P4',
    'SBROS-2024-F8Q6', 'SBROS-2024-G4R3', 'SBROS-2024-H7S1', 'SBROS-2024-J2T9',
    'SBROS-2024-K6U5', 'SBROS-2024-L3V8', 'SBROS-2024-M9W2', 'SBROS-2024-N5X7',
    'SBROS-2024-P1Y4', 'SBROS-2024-Q8Z6', 'SBROS-2024-R4A3', 'SBROS-2024-S7B1',
    'SBROS-2024-T2C9', 'SBROS-2024-U6D5', 'SBROS-2024-V3E8'
  ) THEN
    RETURN JSON_BUILD_OBJECT('success', false, 'error', 'Invalid access code');
  END IF;
  
  BEGIN
    -- Insert the investment record with access_code
    INSERT INTO public.investments (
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
      p_access_code,
      NOW(),
      NOW()
    ) RETURNING id INTO v_investment_id;
    
    -- Return success response
    RETURN JSON_BUILD_OBJECT(
      'success', true,
      'message', 'Investment recorded successfully',
      'investment_id', v_investment_id,
      'wallet_address', p_wallet_address,
      'amount', p_amount,
      'token_type', p_token_type,
      'tx_hash', p_tx_hash,
      'access_code', p_access_code
    );
    
  EXCEPTION
    WHEN unique_violation THEN
      -- Handle duplicate transaction hash
      RETURN JSON_BUILD_OBJECT('success', false, 'error', 'Transaction hash already exists');
    WHEN check_violation THEN
      -- Handle constraint violations
      RETURN JSON_BUILD_OBJECT('success', false, 'error', 'Investment data violates database constraints');
    WHEN OTHERS THEN
      -- Handle any other database errors
      RETURN JSON_BUILD_OBJECT('success', false, 'error', 'Database error occurred');
  END;
END;
$$;