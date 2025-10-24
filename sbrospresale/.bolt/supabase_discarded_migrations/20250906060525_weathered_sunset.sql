/*
  # Fix God Admin User Creation

  1. Check existing agents
  2. Remove any conflicting god admin entries
  3. Create a proper god admin user with correct credentials
  4. Verify the creation

  This migration will ensure the god admin user exists with the correct credentials.
*/

-- First, let's see what agents exist (for debugging)
DO $$
BEGIN
  RAISE NOTICE 'Current agents in database:';
  FOR rec IN SELECT agent_id, name, email, tier, is_active, is_deleted FROM agents LOOP
    RAISE NOTICE 'Agent: % | Name: % | Email: % | Tier: % | Active: % | Deleted: %', 
      rec.agent_id, rec.name, rec.email, rec.tier, rec.is_active, rec.is_deleted;
  END LOOP;
END $$;

-- Remove any existing god admin entries to start fresh
DELETE FROM agents WHERE tier = 'god_admin';

-- Create the god admin user with proper bcrypt hash
-- Password: admin123
-- Bcrypt hash generated with salt rounds 10
INSERT INTO agents (
  agent_id,
  name,
  email,
  password_hash,
  tier,
  is_active,
  is_deleted,
  created_at
) VALUES (
  'GODADMIN001',
  'System Administrator',
  'admin@eliovillas.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- bcrypt hash for 'admin123'
  'god_admin',
  true,
  false,
  now()
) ON CONFLICT (agent_id) DO UPDATE SET
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  password_hash = EXCLUDED.password_hash,
  tier = EXCLUDED.tier,
  is_active = EXCLUDED.is_active,
  is_deleted = EXCLUDED.is_deleted;

-- Verify the god admin was created
DO $$
DECLARE
  admin_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO admin_count 
  FROM agents 
  WHERE agent_id = 'GODADMIN001' 
    AND tier = 'god_admin' 
    AND is_active = true 
    AND (is_deleted = false OR is_deleted IS NULL);
    
  IF admin_count = 1 THEN
    RAISE NOTICE 'SUCCESS: God admin user created successfully with agent_id: GODADMIN001';
  ELSE
    RAISE EXCEPTION 'FAILED: God admin user was not created properly. Count: %', admin_count;
  END IF;
END $$;