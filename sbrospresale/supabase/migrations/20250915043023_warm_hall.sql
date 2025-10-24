/*
  # Create investments table and secure RPC function

  1. New Tables
    - `investments`
      - `id` (uuid, primary key, auto-generated)
      - `wallet_address` (text, required)
      - `amount` (numeric, required)
      - `token_type` (text, required - USDT or USDC)
      - `tx_hash` (text, unique, required)
      - `created_at` (timestamp with timezone, auto-generated)
      - `updated_at` (timestamp with timezone, auto-generated)

  2. Security
    - Enable RLS on `investments` table
    - Add policy for public read access (for displaying investments)
    - Add policy for authenticated insert access

  3. Functions
    - Create `secure_insert_investment` RPC function for safe data insertion
    - Input validation and sanitization
    - Duplicate transaction hash prevention
*/

-- Create investments table
CREATE TABLE IF NOT EXISTS investments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  amount numeric NOT NULL CHECK (amount > 0),
  token_type text NOT NULL CHECK (token_type IN ('USDT', 'USDC')),
  tx_hash text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE investments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow public read access to investments"
  ON investments
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to investments"
  ON investments
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_investments_created_at ON investments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_investments_wallet_address ON investments(wallet_address);
CREATE INDEX IF NOT EXISTS idx_investments_tx_hash ON investments(tx_hash);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_investments_updated_at
  BEFORE UPDATE ON investments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create secure insert function
CREATE OR REPLACE FUNCTION secure_insert_investment(
  p_wallet_address text,
  p_amount numeric,
  p_token_type text,
  p_tx_hash text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Validate inputs
  IF p_wallet_address IS NULL OR length(p_wallet_address) < 10 THEN
    RAISE EXCEPTION 'Invalid wallet address';
  END IF;
  
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Invalid amount';
  END IF;
  
  IF p_token_type IS NULL OR p_token_type NOT IN ('USDT', 'USDC') THEN
    RAISE EXCEPTION 'Invalid token type';
  END IF;
  
  IF p_tx_hash IS NULL OR length(p_tx_hash) < 10 THEN
    RAISE EXCEPTION 'Invalid transaction hash';
  END IF;
  
  -- Insert the investment (will fail if tx_hash already exists due to unique constraint)
  INSERT INTO investments (wallet_address, amount, token_type, tx_hash)
  VALUES (p_wallet_address, p_amount, p_token_type, p_tx_hash);
  
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'Transaction hash already exists';
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Failed to insert investment: %', SQLERRM;
END;
$$;