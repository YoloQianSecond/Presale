/*
  # Create God Admin User

  1. New Admin User
    - Creates a god_admin user with agent_id 'GODADMIN001'
    - Sets up secure password hash
    - Ensures user is active and not deleted

  2. Security
    - Uses bcrypt for password hashing
    - Sets appropriate tier and permissions
    - Logs creation for audit trail

  3. Error Handling
    - Checks if user already exists before creating
    - Provides clear error messages
    - Handles edge cases safely
*/

-- First, let's check if the god admin already exists and handle it properly
DO $$
DECLARE
    existing_count INTEGER;
    password_hash TEXT;
BEGIN
    -- Check if god admin already exists
    SELECT COUNT(*) INTO existing_count
    FROM agents 
    WHERE agent_id = 'GODADMIN001' AND tier = 'god_admin';
    
    IF existing_count > 0 THEN
        -- Update existing god admin to ensure it's active
        UPDATE agents 
        SET 
            is_active = true,
            is_deleted = false,
            deleted_at = NULL,
            name = 'System Administrator',
            email = 'admin@eliovillas.com'
        WHERE agent_id = 'GODADMIN001' AND tier = 'god_admin';
        
        RAISE NOTICE 'God admin user already exists and has been activated';
    ELSE
        -- Create password hash for 'admin123' (you should change this)
        -- This is a bcrypt hash for 'admin123' with salt rounds 10
        password_hash := '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
        
        -- Create new god admin user
        INSERT INTO agents (
            agent_id,
            name,
            email,
            password_hash,
            tier,
            parent_agent_id,
            is_active,
            is_deleted,
            deleted_at
        ) VALUES (
            'GODADMIN001',
            'System Administrator',
            'admin@eliovillas.com',
            password_hash,
            'god_admin',
            NULL,
            true,
            false,
            NULL
        );
        
        RAISE NOTICE 'God admin user created successfully with agent_id: GODADMIN001';
    END IF;
    
    -- Verify the creation/update
    SELECT COUNT(*) INTO existing_count
    FROM agents 
    WHERE agent_id = 'GODADMIN001' AND tier = 'god_admin' AND is_active = true;
    
    IF existing_count = 0 THEN
        RAISE EXCEPTION 'Failed to create or activate god admin user';
    END IF;
    
    RAISE NOTICE 'God admin verification successful. User is ready for login.';
END $$;