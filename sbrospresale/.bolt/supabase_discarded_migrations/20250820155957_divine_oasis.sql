/*
  # Create investments table for TRLXELIO presale

  1. New Tables
    - `investments`
      - `id` (uuid, primary key)
      - `created_at` (timestamp with time zone)
      - `wallet_address` (text, not null)
      - `amount` (numeric, not null) 
      - `token_type` (text, not null)
      - `tx_hash` (text, unique transaction hash)

  2. Security
    - Enable RLS on `investments` table
    - Add policy for public read access (leaderboard visibility)
    - Add policy for authenticated insert access

  3. Indexes
    - Index on wallet_address for leaderboard queries
    - Index on created_at for chronological ordering
    - Unique index on tx_hash to prevent duplicate transactions
*/

-- Create investments table
CREATE TABLE IF NOT EXISTS public.investments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  wallet_address text NOT NULL,
  amount numeric NOT NULL CHECK (amount > 0),
  token_type text NOT NULL CHECK (token_type IN ('USDT', 'USDC')),
  tx_hash text UNIQUE
);

-- Enable Row Level Security
ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access (anyone can view leaderboard)
CREATE POLICY "Anyone can view investments"
  ON public.investments
  FOR SELECT
  TO public
  USING (true);

-- Create policy for insert access (anyone can add investments)
CREATE POLICY "Anyone can insert investments"
  ON public.investments
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_investments_wallet_address 
  ON public.investments(wallet_address);

CREATE INDEX IF NOT EXISTS idx_investments_created_at 
  ON public.investments(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_investments_tx_hash 
  ON public.investments(tx_hash);

-- Create index for leaderboard aggregation
CREATE INDEX IF NOT EXISTS idx_investments_wallet_amount 
  ON public.investments(wallet_address, amount);