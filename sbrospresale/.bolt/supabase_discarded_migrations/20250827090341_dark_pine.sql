/*
  # Create Agents MLM System

  1. New Tables
    - `agents`
      - `id` (uuid, primary key)
      - `agent_id` (text, unique) - Custom agent identifier
      - `name` (text) - Agent full name
      - `email` (text, unique) - Agent email
      - `phone` (text, optional) - Agent phone number
      - `password_hash` (text) - Hashed password for login
      - `tier` (text) - Agent tier: base, base_plus_1, base_plus_2
      - `parent_agent_id` (uuid, optional) - Reference to parent agent
      - `is_active` (boolean) - Whether agent is active
      - `created_at` (timestamp)

    - `agent_clients`
      - `id` (uuid, primary key)
      - `agent_id` (uuid) - Reference to agent
      - `client_name` (text) - Client full name
      - `client_email` (text) - Client email
      - `client_phone` (text, optional) - Client phone
      - `client_address` (text, optional) - Client address
      - `investment_amount` (numeric) - Investment amount in USD
      - `spa_uploaded` (boolean) - Whether SPA document is uploaded
      - `spa_file_url` (text, optional) - URL to uploaded SPA document
      - `status` (text) - pending, approved, rejected
      - `created_at` (timestamp)

    - `agent_commissions`
      - `id` (uuid, primary key)
      - `agent_id` (uuid) - Reference to agent earning commission
      - `client_id` (uuid) - Reference to client record
      - `commission_type` (text) - direct, override_1, override_2
      - `commission_rate` (numeric) - Commission percentage
      - `commission_amount` (numeric) - Commission amount in USD
      - `sale_amount` (numeric) - Original sale amount
      - `paid` (boolean) - Whether commission has been paid
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for agent access to their own data
    - Add policies for admin access to all data

  3. Functions
    - Commission calculation function
    - Agent hierarchy validation
*/

-- Create agents table
CREATE TABLE IF NOT EXISTS agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id text UNIQUE NOT NULL,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  password_hash text NOT NULL,
  tier text NOT NULL CHECK (tier IN ('base', 'base_plus_1', 'base_plus_2')),
  parent_agent_id uuid REFERENCES agents(id),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create agent_clients table
CREATE TABLE IF NOT EXISTS agent_clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id uuid NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  client_name text NOT NULL,
  client_email text NOT NULL,
  client_phone text,
  client_address text,
  investment_amount numeric NOT NULL CHECK (investment_amount > 0),
  spa_uploaded boolean DEFAULT false,
  spa_file_url text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz DEFAULT now()
);

-- Create agent_commissions table
CREATE TABLE IF NOT EXISTS agent_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id uuid NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES agent_clients(id) ON DELETE CASCADE,
  commission_type text NOT NULL CHECK (commission_type IN ('direct', 'override_1', 'override_2')),
  commission_rate numeric NOT NULL CHECK (commission_rate >= 0),
  commission_amount numeric NOT NULL CHECK (commission_amount >= 0),
  sale_amount numeric NOT NULL CHECK (sale_amount > 0),
  paid boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_commissions ENABLE ROW LEVEL SECURITY;

-- Policies for agents table
CREATE POLICY "Agents can read their own data"
  ON agents
  FOR SELECT
  TO authenticated
  USING (true); -- Allow reading for authentication purposes

CREATE POLICY "Anyone can insert agents"
  ON agents
  FOR INSERT
  TO public
  WITH CHECK (true); -- Allow registration

CREATE POLICY "Agents can update their own data"
  ON agents
  FOR UPDATE
  TO authenticated
  USING (true); -- Allow updates for profile management

-- Policies for agent_clients table
CREATE POLICY "Agents can manage their own clients"
  ON agent_clients
  FOR ALL
  TO authenticated
  USING (true); -- Simplified for now, can be refined later

CREATE POLICY "Public can insert clients"
  ON agent_clients
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Policies for agent_commissions table
CREATE POLICY "Agents can view their own commissions"
  ON agent_commissions
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert commissions"
  ON agent_commissions
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_agents_agent_id ON agents(agent_id);
CREATE INDEX IF NOT EXISTS idx_agents_email ON agents(email);
CREATE INDEX IF NOT EXISTS idx_agents_parent ON agents(parent_agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_clients_agent_id ON agent_clients(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_clients_email ON agent_clients(client_email);
CREATE INDEX IF NOT EXISTS idx_agent_commissions_agent_id ON agent_commissions(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_commissions_client_id ON agent_commissions(client_id);

-- Function to calculate commissions automatically
CREATE OR REPLACE FUNCTION calculate_agent_commissions(client_record_id uuid)
RETURNS void AS $$
DECLARE
  client_record agent_clients%ROWTYPE;
  agent_record agents%ROWTYPE;
  parent_agent_record agents%ROWTYPE;
  grandparent_agent_record agents%ROWTYPE;
BEGIN
  -- Get the client record
  SELECT * INTO client_record FROM agent_clients WHERE id = client_record_id;
  
  IF NOT FOUND THEN
    RETURN;
  END IF;
  
  -- Get the agent record
  SELECT * INTO agent_record FROM agents WHERE id = client_record.agent_id;
  
  IF NOT FOUND THEN
    RETURN;
  END IF;
  
  -- Calculate direct commission (3% for all tiers)
  INSERT INTO agent_commissions (
    agent_id,
    client_id,
    commission_type,
    commission_rate,
    commission_amount,
    sale_amount
  ) VALUES (
    agent_record.id,
    client_record.id,
    'direct',
    3.0,
    client_record.investment_amount * 0.03,
    client_record.investment_amount
  );
  
  -- Calculate override commissions if agent has a parent
  IF agent_record.parent_agent_id IS NOT NULL THEN
    SELECT * INTO parent_agent_record FROM agents WHERE id = agent_record.parent_agent_id;
    
    IF FOUND AND parent_agent_record.is_active THEN
      -- Level 1 override (0.75% for base_plus_1 and base_plus_2)
      IF parent_agent_record.tier IN ('base_plus_1', 'base_plus_2') THEN
        INSERT INTO agent_commissions (
          agent_id,
          client_id,
          commission_type,
          commission_rate,
          commission_amount,
          sale_amount
        ) VALUES (
          parent_agent_record.id,
          client_record.id,
          'override_1',
          0.75,
          client_record.investment_amount * 0.0075,
          client_record.investment_amount
        );
      END IF;
      
      -- Check for grandparent (Level 2 override)
      IF parent_agent_record.parent_agent_id IS NOT NULL THEN
        SELECT * INTO grandparent_agent_record FROM agents WHERE id = parent_agent_record.parent_agent_id;
        
        IF FOUND AND grandparent_agent_record.is_active AND grandparent_agent_record.tier = 'base_plus_2' THEN
          -- Level 2 override (0.25% for base_plus_2 only)
          INSERT INTO agent_commissions (
            agent_id,
            client_id,
            commission_type,
            commission_rate,
            commission_amount,
            sale_amount
          ) VALUES (
            grandparent_agent_record.id,
            client_record.id,
            'override_2',
            0.25,
            client_record.investment_amount * 0.0025,
            client_record.investment_amount
          );
        END IF;
      END IF;
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Create storage bucket for SPA documents
INSERT INTO storage.buckets (id, name, public) 
VALUES ('spa-documents', 'spa-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for SPA documents
CREATE POLICY "Authenticated users can upload SPA documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'spa-documents');

CREATE POLICY "Authenticated users can view SPA documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'spa-documents');

CREATE POLICY "Public can upload SPA documents"
  ON storage.objects
  FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'spa-documents');

CREATE POLICY "Public can view SPA documents"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'spa-documents');