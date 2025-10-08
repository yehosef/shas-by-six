-- Migration: Add segment-based storage to amudim and sections tables
-- Date: 2025-10-03

-- Add segment columns to amudim table
ALTER TABLE amudim ADD COLUMN gemara_segments TEXT; -- JSON array of strings
ALTER TABLE amudim ADD COLUMN rashi_segments TEXT;  -- JSON array of strings
ALTER TABLE amudim ADD COLUMN tosfos_segments TEXT; -- JSON array of strings

-- Add segment index columns to sections table
ALTER TABLE sections ADD COLUMN start_segment INTEGER;
ALTER TABLE sections ADD COLUMN end_segment INTEGER;

-- Create indexes for new columns
CREATE INDEX IF NOT EXISTS idx_sections_segments ON sections(amud_id, start_segment, end_segment);
