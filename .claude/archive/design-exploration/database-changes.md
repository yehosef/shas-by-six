# Database Schema Changes

## Overview
The current database schema stores sections with start/end amud references but lacks the text positioning data needed for inline highlighting. We need to add fields to support precise text boundaries and Hebrew name extraction.

## Current Sections Table Schema

```sql
-- Current structure (from backend/db/schema.sql)
CREATE TABLE sections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amud_id INTEGER NOT NULL,
    section_number INTEGER NOT NULL CHECK (section_number BETWEEN 1 AND 6),
    name TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    start_amud_id INTEGER,
    end_amud_id INTEGER,
    FOREIGN KEY (amud_id) REFERENCES amudim(id) ON DELETE CASCADE,
    FOREIGN KEY (start_amud_id) REFERENCES amudim(id),
    FOREIGN KEY (end_amud_id) REFERENCES amudim(id),
    UNIQUE(amud_id, section_number)
);
```

## Required Schema Updates

### 1. Add Text Position Fields

```sql
-- Add columns for text positioning
ALTER TABLE sections ADD COLUMN start_text_offset INTEGER;
ALTER TABLE sections ADD COLUMN end_text_offset INTEGER;
ALTER TABLE sections ADD COLUMN start_word_index INTEGER;
ALTER TABLE sections ADD COLUMN end_word_index INTEGER;

-- Add text type specification (gemara, rashi, tosfos, or all)
ALTER TABLE sections ADD COLUMN text_type VARCHAR(20) DEFAULT 'gemara';

-- Add Hebrew snippet for table display
ALTER TABLE sections ADD COLUMN hebrew_snippet TEXT;

-- Add highlighting color
ALTER TABLE sections ADD COLUMN highlight_color VARCHAR(7) DEFAULT '#FFA500';

-- Add word count for analytics
ALTER TABLE sections ADD COLUMN word_count INTEGER;

-- Add character count for analytics
ALTER TABLE sections ADD COLUMN char_count INTEGER;
```

### 2. Migration Script

Create `backend/db/migrations/001_add_text_positions.sql`:

```sql
-- Migration: Add text positioning to sections table
-- Date: [Current Date]
-- Description: Support for inline text highlighting

BEGIN TRANSACTION;

-- Add new columns
ALTER TABLE sections ADD COLUMN start_text_offset INTEGER;
ALTER TABLE sections ADD COLUMN end_text_offset INTEGER;
ALTER TABLE sections ADD COLUMN start_word_index INTEGER;
ALTER TABLE sections ADD COLUMN end_word_index INTEGER;
ALTER TABLE sections ADD COLUMN text_type VARCHAR(20) DEFAULT 'gemara';
ALTER TABLE sections ADD COLUMN hebrew_snippet TEXT;
ALTER TABLE sections ADD COLUMN highlight_color VARCHAR(7) DEFAULT '#FFA500';
ALTER TABLE sections ADD COLUMN word_count INTEGER;
ALTER TABLE sections ADD COLUMN char_count INTEGER;

-- Create indexes for better performance
CREATE INDEX idx_sections_text_positions ON sections(start_text_offset, end_text_offset);
CREATE INDEX idx_sections_text_type ON sections(text_type);
CREATE INDEX idx_sections_amud_section ON sections(amud_id, section_number);

-- Update existing sections with default values
UPDATE sections SET
    text_type = 'gemara',
    highlight_color = '#FFA500'
WHERE start_text_offset IS NULL;

COMMIT;
```

## 3. Updated Schema Documentation

### Full Sections Table Structure (After Migration)

```sql
CREATE TABLE sections (
    -- Core identification
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amud_id INTEGER NOT NULL,
    section_number INTEGER NOT NULL CHECK (section_number BETWEEN 1 AND 6),

    -- Section metadata
    name TEXT,                          -- Hebrew name of section
    description TEXT,                   -- Optional description
    hebrew_snippet TEXT,               -- First few Hebrew words for table display

    -- Text positioning (NEW)
    start_text_offset INTEGER,         -- Character offset in text
    end_text_offset INTEGER,           -- Character offset in text
    start_word_index INTEGER,          -- Word index for more reliable positioning
    end_word_index INTEGER,            -- Word index for more reliable positioning
    text_type VARCHAR(20) DEFAULT 'gemara', -- 'gemara', 'rashi', 'tosfos', or 'all'

    -- Visual presentation (NEW)
    highlight_color VARCHAR(7) DEFAULT '#FFA500', -- Hex color for highlighting

    -- Analytics (NEW)
    word_count INTEGER,                -- Number of words in section
    char_count INTEGER,                -- Number of characters in section

    -- Cross-amud boundaries (existing)
    start_amud_id INTEGER,
    end_amud_id INTEGER,

    -- Timestamps
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    FOREIGN KEY (amud_id) REFERENCES amudim(id) ON DELETE CASCADE,
    FOREIGN KEY (start_amud_id) REFERENCES amudim(id),
    FOREIGN KEY (end_amud_id) REFERENCES amudim(id),
    UNIQUE(amud_id, section_number)
);

-- Indexes
CREATE INDEX idx_sections_text_positions ON sections(start_text_offset, end_text_offset);
CREATE INDEX idx_sections_text_type ON sections(text_type);
CREATE INDEX idx_sections_amud_section ON sections(amud_id, section_number);
```

## 4. Text Storage Structure

### Current Amudim Text Storage
The current structure stores text as JSON in the `text_content` column. We need to understand how text is structured to calculate offsets.

#### Expected Text Structure:
```json
{
  "gemara": "Hebrew text of Gemara...",
  "rashi": "Hebrew text of Rashi commentary...",
  "tosfos": "Hebrew text of Tosfos commentary..."
}
```

### Text Offset Calculation
When creating sections, we need to calculate:

1. **Character Offsets**: Position within the full text string
2. **Word Boundaries**: More reliable for Hebrew text with varying character widths
3. **Cross-Text Boundaries**: Sections spanning multiple text types

#### Example Section Storage:
```sql
INSERT INTO sections (
    amud_id,
    section_number,
    name,
    hebrew_snippet,
    start_text_offset,
    end_text_offset,
    start_word_index,
    end_word_index,
    text_type,
    highlight_color,
    word_count,
    char_count
) VALUES (
    1,
    1,
    'מאימתי קורין את שמע בערבין',
    'מאימתי קורין',
    0,
    156,
    0,
    23,
    'gemara',
    '#FFA500',
    24,
    156
);
```

## 5. API Changes Required

### Backend Route Updates

#### GET /api/amudim/:id
**Current Response:**
```json
{
  "id": 1,
  "name_english": "Berakhot",
  "daf_number": "2",
  "amud_side": "a",
  "text_content": {...},
  "sections": [
    {
      "id": 1,
      "section_number": 1,
      "name": "Section Name",
      "description": "..."
    }
  ]
}
```

**Required Response:**
```json
{
  "id": 1,
  "name_english": "Berakhot",
  "daf_number": "2",
  "amud_side": "a",
  "text_content": {...},
  "sections": [
    {
      "id": 1,
      "section_number": 1,
      "name": "מאימתי קורין את שמע בערבין",
      "hebrew_snippet": "מאימתי קורין",
      "description": "...",
      "start_text_offset": 0,
      "end_text_offset": 156,
      "start_word_index": 0,
      "end_word_index": 23,
      "text_type": "gemara",
      "highlight_color": "#FFA500",
      "word_count": 24,
      "char_count": 156,
      "completed": false
    }
  ]
}
```

#### POST/PUT /api/sections
**Required Request Body:**
```json
{
  "amud_id": 1,
  "section_number": 1,
  "name": "מאימתי קורין את שמע בערבין",
  "description": "Opening question about evening Shema",
  "start_text_offset": 0,
  "end_text_offset": 156,
  "start_word_index": 0,
  "end_word_index": 23,
  "text_type": "gemara",
  "highlight_color": "#FFA500"
}
```

### Backend Implementation Updates

#### Section Creation Logic (backend/src/routes/sections.js):
```javascript
// Add text analysis when creating sections
app.post('/api/sections', async (req, res) => {
  const {
    amud_id,
    section_number,
    name,
    description,
    start_text_offset,
    end_text_offset,
    start_word_index,
    end_word_index,
    text_type,
    highlight_color
  } = req.body;

  // Get the amud text to extract snippet and calculate metrics
  const amud = await getAmudById(amud_id);
  const text = amud.text_content[text_type] || '';

  // Extract Hebrew snippet (first 2-3 words)
  const sectionText = text.substring(start_text_offset, end_text_offset);
  const hebrew_snippet = extractHebrewSnippet(sectionText);

  // Calculate metrics
  const word_count = countHebrewWords(sectionText);
  const char_count = end_text_offset - start_text_offset;

  const result = await db.run(`
    INSERT INTO sections (
      amud_id, section_number, name, description,
      start_text_offset, end_text_offset,
      start_word_index, end_word_index,
      text_type, hebrew_snippet, highlight_color,
      word_count, char_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    amud_id, section_number, name, description,
    start_text_offset, end_text_offset,
    start_word_index, end_word_index,
    text_type, hebrew_snippet, highlight_color,
    word_count, char_count
  ]);

  res.json({ id: result.lastID, ...req.body, hebrew_snippet, word_count, char_count });
});

// Helper functions
function extractHebrewSnippet(text) {
  // Extract first 2-3 Hebrew words for table display
  const words = text.trim().split(/\s+/).slice(0, 3);
  return words.join(' ');
}

function countHebrewWords(text) {
  // Count Hebrew words in the text
  return text.trim().split(/\s+/).length;
}
```

## 6. Data Migration Strategy

### Step 1: Run Migration
```bash
# Apply the schema changes
npm run db:migrate

# Or manually:
sqlite3 backend/db/shas_by_six.db < backend/db/migrations/001_add_text_positions.sql
```

### Step 2: Populate Existing Sections (Optional)
If there are existing sections without position data, create a script to calculate approximate positions:

```javascript
// scripts/migrate_section_positions.js
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./backend/db/shas_by_six.db');

async function migrateSectionPositions() {
  const sections = await db.all('SELECT * FROM sections WHERE start_text_offset IS NULL');

  for (const section of sections) {
    // Attempt to find section text based on name
    const amud = await db.get('SELECT text_content FROM amudim WHERE id = ?', section.amud_id);
    const text = JSON.parse(amud.text_content);

    // Simple heuristic: find first occurrence of section name in text
    const gemaraText = text.gemara || '';
    const startOffset = gemaraText.indexOf(section.name);

    if (startOffset !== -1) {
      // Estimate section length (e.g., 200 characters)
      const endOffset = Math.min(startOffset + 200, gemaraText.length);
      const sectionText = gemaraText.substring(startOffset, endOffset);

      await db.run(`
        UPDATE sections SET
          start_text_offset = ?,
          end_text_offset = ?,
          text_type = 'gemara',
          hebrew_snippet = ?,
          word_count = ?,
          char_count = ?
        WHERE id = ?
      `, [
        startOffset,
        endOffset,
        extractHebrewSnippet(sectionText),
        countHebrewWords(sectionText),
        endOffset - startOffset,
        section.id
      ]);
    }
  }
}
```

### Step 3: Verify Data
```sql
-- Check that all sections have position data
SELECT COUNT(*) as total_sections,
       COUNT(start_text_offset) as positioned_sections
FROM sections;

-- Sample section data
SELECT id, name, hebrew_snippet, start_text_offset, end_text_offset, word_count
FROM sections
LIMIT 5;
```

## 7. Performance Considerations

### Indexing Strategy
```sql
-- Essential indexes for highlighting performance
CREATE INDEX idx_sections_text_positions ON sections(start_text_offset, end_text_offset);
CREATE INDEX idx_sections_amud_section ON sections(amud_id, section_number);
CREATE INDEX idx_sections_text_type ON sections(text_type);

-- Composite index for common queries
CREATE INDEX idx_sections_amud_type_position ON sections(amud_id, text_type, start_text_offset);
```

### Query Optimization
```sql
-- Efficient query to get sections for highlighting
SELECT id, section_number, name, hebrew_snippet,
       start_text_offset, end_text_offset, text_type, highlight_color
FROM sections
WHERE amud_id = ?
  AND text_type IN ('gemara', 'all')
ORDER BY start_text_offset;
```

## 8. Testing Data

### Sample Insert for Testing
```sql
-- Insert test section with all new fields
INSERT INTO sections (
    amud_id, section_number, name, description,
    start_text_offset, end_text_offset,
    start_word_index, end_word_index,
    text_type, hebrew_snippet, highlight_color,
    word_count, char_count
) VALUES (
    1, 1,
    'מאימתי קורין את שמע בערבין',
    'Opening question about the proper time for evening Shema',
    0, 156,
    0, 23,
    'gemara',
    'מאימתי קורין את שמע',
    '#FFA500',
    24, 156
);
```

### Validation Queries
```sql
-- Verify text positions make sense
SELECT s.name, s.start_text_offset, s.end_text_offset, s.char_count,
       (s.end_text_offset - s.start_text_offset) as calculated_length
FROM sections s
WHERE s.char_count != (s.end_text_offset - s.start_text_offset);

-- Check for overlapping sections (should be allowed but worth noting)
SELECT s1.section_number as sec1, s2.section_number as sec2,
       s1.start_text_offset, s1.end_text_offset,
       s2.start_text_offset, s2.end_text_offset
FROM sections s1
JOIN sections s2 ON s1.amud_id = s2.amud_id
WHERE s1.id != s2.id
  AND s1.start_text_offset < s2.end_text_offset
  AND s2.start_text_offset < s1.end_text_offset;
```

## Summary

The database changes provide:

1. **Precise Text Positioning**: Character and word offsets for accurate highlighting
2. **Hebrew Text Snippets**: For display in table views
3. **Visual Customization**: Colors and styling options
4. **Analytics Data**: Word and character counts
5. **Multi-Text Support**: Sections in Gemara, Rashi, or Tosfos
6. **Performance Optimization**: Proper indexing for fast queries

These changes enable the inline highlighting system required by the design while maintaining backward compatibility with existing section data.