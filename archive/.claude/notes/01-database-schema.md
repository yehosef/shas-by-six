# Database Schema Design

## Overview
SQLite database with tables for masechtot, amudim, sections, and text content.

## Tables

### 1. masechtot (Tractates)
```sql
CREATE TABLE masechtot (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_english VARCHAR(100) NOT NULL UNIQUE,
    name_hebrew VARCHAR(100) NOT NULL,
    seder VARCHAR(50), -- Order (Zeraim, Moed, etc.)
    total_amudim INTEGER NOT NULL,
    display_order INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2. amudim (Pages)
```sql
CREATE TABLE amudim (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    masechet_id INTEGER NOT NULL,
    daf_number INTEGER NOT NULL, -- Page number (2, 3, 4, etc.)
    amud_side CHAR(1) NOT NULL, -- 'a' or 'b'
    short_name VARCHAR(100), -- Admin-assigned short name
    has_sections BOOLEAN DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (masechet_id) REFERENCES masechtot(id),
    UNIQUE(masechet_id, daf_number, amud_side)
);
```

### 3. gemara_text
```sql
CREATE TABLE gemara_text (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amud_id INTEGER NOT NULL,
    text_hebrew TEXT NOT NULL,
    text_english TEXT, -- Optional English translation
    segment_number INTEGER NOT NULL, -- Order within the amud
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (amud_id) REFERENCES amudim(id),
    UNIQUE(amud_id, segment_number)
);
```

### 4. rashi_text
```sql
CREATE TABLE rashi_text (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amud_id INTEGER NOT NULL,
    text_hebrew TEXT NOT NULL,
    segment_number INTEGER NOT NULL,
    gemara_segment_ref INTEGER, -- Which Gemara segment this comments on
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (amud_id) REFERENCES amudim(id),
    UNIQUE(amud_id, segment_number)
);
```

### 5. tosfos_text
```sql
CREATE TABLE tosfos_text (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amud_id INTEGER NOT NULL,
    text_hebrew TEXT NOT NULL,
    segment_number INTEGER NOT NULL,
    gemara_segment_ref INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (amud_id) REFERENCES amudim(id),
    UNIQUE(amud_id, segment_number)
);
```

### 6. sections
```sql
CREATE TABLE sections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amud_id INTEGER NOT NULL,
    section_number INTEGER NOT NULL CHECK (section_number BETWEEN 1 AND 6),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    start_segment INTEGER NOT NULL, -- Starting segment number in gemara_text
    end_segment INTEGER NOT NULL,   -- Ending segment number in gemara_text
    -- For cross-page sections:
    spans_to_next_amud BOOLEAN DEFAULT 0,
    spans_from_prev_amud BOOLEAN DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (amud_id) REFERENCES amudim(id),
    UNIQUE(amud_id, section_number)
);
```

### 7. section_boundaries (For cross-page sections)
```sql
CREATE TABLE section_boundaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    section_id INTEGER NOT NULL,
    amud_id INTEGER NOT NULL,
    start_segment INTEGER,
    end_segment INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE,
    FOREIGN KEY (amud_id) REFERENCES amudim(id)
);
```

## Indexes
```sql
-- Performance indexes
CREATE INDEX idx_amudim_masechet ON amudim(masechet_id);
CREATE INDEX idx_gemara_amud ON gemara_text(amud_id);
CREATE INDEX idx_rashi_amud ON rashi_text(amud_id);
CREATE INDEX idx_tosfos_amud ON tosfos_text(amud_id);
CREATE INDEX idx_sections_amud ON sections(amud_id);
CREATE INDEX idx_section_boundaries ON section_boundaries(section_id, amud_id);
```

## Key Design Decisions

### 1. Text Storage
- Store Hebrew text as-is from Sefaria
- Each text segment gets its own row for flexibility
- Segment numbers maintain order and allow precise section boundaries

### 2. Section Management
- Each amud has exactly 6 sections (enforced by check constraint)
- Sections reference segment numbers for precise boundaries
- Cross-page sections handled via section_boundaries table

### 3. No User Tables (MVP)
- No authentication in v1
- All edits are anonymous
- Can add user tracking later without breaking existing schema

### 4. Optimizations
- Indexes on foreign keys for fast joins
- Unique constraints prevent duplicate data
- Timestamps for audit trail

## Migration Strategy
1. Create all tables in order (respecting foreign keys)
2. Import masechet metadata
3. Import amudim for each masechet
4. Import text from Sefaria API
5. Allow section creation through UI

## Questions to Resolve
1. Should we cache Sefaria API responses?
2. How often should we sync text updates from Sefaria?
3. Should we store text formatting (bold, italics) from Sefaria?
4. Do we need a revision history for sections?