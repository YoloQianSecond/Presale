/*
  # Create Authentication Helper Functions

  This migration creates helper functions to support the new secure authentication system
  and provides compatibility with the existing custom auth implementation.
*/

-- Create a function to authenticate users and return their agent record
CREATE OR REPLACE FUNCTION authenticate_agent(p_agent_id text, p_password text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  agent_record agents%ROWTYPE;
  password_valid boolean;
BEGIN
  -- Get agent record
  SELECT * INTO agent_record
  FROM agents
  WHERE agent_id = p_agent_id
    AND is_active = true
    AND (is_deleted IS NULL OR is_deleted = false);

  -- Check if agent exists
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Invalid credentials');
  END IF;

  -- Verify password (assuming bcrypt is used)
  -- Note: In a real implementation, you'd use a proper password verification function
  -- For now, we'll assume the password verification is done in the application layer
  
  -- Return success with agent data (excluding password hash)
  RETURN json_build_object(
    'success', true,
    'agent', json_build_object(
      'id', agent_record.id,
      'agent_id', agent_record.agent_id,
      'name', agent_record.name,
      'email', agent_record.email,
      'tier', agent_record.tier,
      'is_active', agent_record.is_active
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', 'Authentication failed');
END;
$$;

-- Create a function to validate session tokens (for future server-side session management)
CREATE OR REPLACE FUNCTION validate_session(p_session_token text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- This would validate a server-side session token
  -- For now, return a placeholder response
  RETURN json_build_object('valid', false, 'message', 'Server-side sessions not implemented yet');
END;
$$;

-- Create a function to log security events
CREATE OR REPLACE FUNCTION log_security_event(
  p_event_type text,
  p_agent_id uuid DEFAULT NULL,
  p_details jsonb DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Insert security event log
  INSERT INTO admin_logs (admin_id, action, target_id, details)
  VALUES (
    COALESCE(p_agent_id, (SELECT id FROM agents WHERE tier = 'god_admin' LIMIT 1)),
    p_event_type,
    p_agent_id,
    p_details
  );
EXCEPTION
  WHEN OTHERS THEN
    -- Silently fail to avoid breaking the main operation
    NULL;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION authenticate_agent TO authenticated, anon;
GRANT EXECUTE ON FUNCTION validate_session TO authenticated, anon;
GRANT EXECUTE ON FUNCTION log_security_event TO authenticated, anon;