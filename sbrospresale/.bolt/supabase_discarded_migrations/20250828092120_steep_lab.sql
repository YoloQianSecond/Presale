/*
  # Add soft delete columns to agents table

  1. New Columns
    - `is_deleted` (boolean, default false) - Flag to mark deleted agents
    - `deleted_at` (timestamptz, nullable) - Timestamp when agent was deleted

  2. Changes
    - Add soft delete columns to support admin deletion functionality
    - Update existing records to have is_deleted = false
    - Add index for performance on soft delete queries

  3. Security
    - Maintains existing RLS policies
    - Allows proper soft delete operations
*/

-- Add soft delete columns to agents table
DO $$
BEGIN
  -- Add is_deleted column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'agents' AND column_name = 'is_deleted'
  ) THEN
    ALTER TABLE agents ADD COLUMN is_deleted boolean DEFAULT false;
  END IF;

  -- Add deleted_at column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'agents' AND column_name = 'deleted_at'
  ) THEN
    ALTER TABLE agents ADD COLUMN deleted_at timestamptz;
  END IF;
END $$;

-- Update existing records to have is_deleted = false if null
UPDATE agents SET is_deleted = false WHERE is_deleted IS NULL;

-- Add index for performance on soft delete queries
CREATE INDEX IF NOT EXISTS idx_agents_is_deleted ON agents (is_deleted);
CREATE INDEX IF NOT EXISTS idx_agents_deleted_at ON agents (deleted_at) WHERE deleted_at IS NOT NULL;