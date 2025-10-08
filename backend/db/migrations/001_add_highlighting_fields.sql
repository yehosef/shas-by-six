-- Migration: Add highlighting and text position fields to sections table
-- Date: 2025-01-15
-- Description: Support for inline text highlighting with chunk-based positioning

BEGIN TRANSACTION;

-- Add new columns for highlighting system
ALTER TABLE sections ADD COLUMN start_text_offset INTEGER DEFAULT 0;
ALTER TABLE sections ADD COLUMN end_text_offset INTEGER DEFAULT -1;
ALTER TABLE sections ADD COLUMN start_word_index INTEGER DEFAULT 0;
ALTER TABLE sections ADD COLUMN end_word_index INTEGER DEFAULT -1;

-- Add text type specification (gemara, rashi, tosfos, or all)
ALTER TABLE sections ADD COLUMN text_type VARCHAR(20) DEFAULT 'gemara';

-- Add Hebrew snippet for table display (first few words)
ALTER TABLE sections ADD COLUMN hebrew_snippet TEXT;

-- Add highlighting color
ALTER TABLE sections ADD COLUMN highlight_color VARCHAR(7) DEFAULT '#FFA500';

-- Add analytics fields
ALTER TABLE sections ADD COLUMN word_count INTEGER;
ALTER TABLE sections ADD COLUMN char_count INTEGER;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_sections_text_positions ON sections(start_text_offset, end_text_offset);
CREATE INDEX IF NOT EXISTS idx_sections_text_type ON sections(text_type);
CREATE INDEX IF NOT EXISTS idx_sections_amud_section ON sections(amud_id, section_number);

-- Update existing sections with default values
UPDATE sections SET
    start_text_offset = 0,
    end_text_offset = -1,
    start_word_index = 0,
    end_word_index = -1,
    text_type = 'gemara',
    highlight_color = '#FFA500'
WHERE start_text_offset IS NULL;

-- Extract hebrew_snippet from existing name field (first 3 words)
UPDATE sections SET
    hebrew_snippet = CASE
        WHEN LENGTH(name) > 20 THEN SUBSTR(name, 1, 20) || '...'
        ELSE name
    END
WHERE hebrew_snippet IS NULL AND name IS NOT NULL;

COMMIT;