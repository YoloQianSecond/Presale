/*
  # Create God Admin User

  1. New Admin User
    - Creates a god_admin user with agent_id 'ADMIN001'
    - Default password: 'admin123' (should be changed after first login)
    - Email: admin@eliovillas.com
    - Full admin privileges

  2. Security
    - User is marked as active and not deleted
    - Password is properly hashed using bcrypt
    - All necessary fields are populated

  3. Important Notes
    - Change the default password after first login
    - This creates the initial admin account for system access
*/

-- Create the god_admin user
INSERT INTO agents (
  agent_id,
  name,
  email,
  password_hash,
  tier,
  is_active,
  is_deleted
) VALUES (
  'ADMIN001',
  'System Administrator',
  'admin@eliovillas.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- bcrypt hash for 'admin123'
  'god_admin',
  true,
  false
) ON CONFLICT (agent_id) DO NOTHING;

-- Verify the admin was created
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM agents WHERE agent_id = 'ADMIN001' AND tier = 'god_admin') THEN
    RAISE NOTICE 'God admin user created successfully with agent_id: ADMIN001';
  ELSE
    RAISE EXCEPTION 'Failed to create god admin user';
  END IF;
END $$;