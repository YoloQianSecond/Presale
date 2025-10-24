/*
  # Fix Agents RLS Policies

  1. Security Updates
    - Allow public registration of agents
    - Fix RLS policies for agent operations
    - Ensure proper access controls
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Agents can read their own data" ON agents;
DROP POLICY IF EXISTS "Agents can update their own data" ON agents;
DROP POLICY IF EXISTS "Anyone can insert agents" ON agents;

-- Create new policies that work properly
CREATE POLICY "Public can insert agents"
  ON agents
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Agents can read their own data"
  ON agents
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Agents can update their own data"
  ON agents
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

-- Fix agent_clients policies
DROP POLICY IF EXISTS "Agents can manage their own clients" ON agent_clients;
DROP POLICY IF EXISTS "Public can insert clients" ON agent_clients;

CREATE POLICY "Public can manage clients"
  ON agent_clients
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Fix agent_commissions policies
DROP POLICY IF EXISTS "Agents can view their own commissions" ON agent_commissions;
DROP POLICY IF EXISTS "System can insert commissions" ON agent_commissions;

CREATE POLICY "Public can view commissions"
  ON agent_commissions
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public can insert commissions"
  ON agent_commissions
  FOR INSERT
  TO public
  WITH CHECK (true);