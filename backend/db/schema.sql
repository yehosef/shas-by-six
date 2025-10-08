-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'viewer' CHECK(role IN ('viewer', 'editor', 'admin')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Masechtot (Tractates) table
CREATE TABLE IF NOT EXISTS masechtot (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_english TEXT NOT NULL,
    name_hebrew TEXT NOT NULL,
    seder TEXT NOT NULL,
    total_amudim INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Amudim (Pages) table
CREATE TABLE IF NOT EXISTS amudim (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    masechet_id INTEGER NOT NULL,
    daf_number INTEGER NOT NULL,
    amud_side TEXT NOT NULL CHECK(amud_side IN ('a', 'b')),
    short_name TEXT,
    gemara_text TEXT,
    rashi_text TEXT,
    tosfos_text TEXT,
    gemara_segments TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (masechet_id) REFERENCES masechtot(id),
    UNIQUE(masechet_id, daf_number, amud_side)
);

-- Sections table (6 sections per amud)
CREATE TABLE IF NOT EXISTS sections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amud_id INTEGER NOT NULL,
    section_number INTEGER NOT NULL CHECK(section_number BETWEEN 1 AND 6),
    name TEXT NOT NULL,
    description TEXT,
    start_text TEXT,
    end_text TEXT,
    start_segment INTEGER,
    end_segment INTEGER,
    includes_previous_amud BOOLEAN DEFAULT 0,
    includes_next_amud BOOLEAN DEFAULT 0,
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (amud_id) REFERENCES amudim(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    UNIQUE(amud_id, section_number)
);

-- User progress tracking
CREATE TABLE IF NOT EXISTS user_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    section_id INTEGER NOT NULL,
    completed BOOLEAN DEFAULT 0,
    completed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (section_id) REFERENCES sections(id),
    UNIQUE(user_id, section_id)
);

-- Session table for authentication
CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token TEXT UNIQUE NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_amudim_masechet ON amudim(masechet_id);
CREATE INDEX IF NOT EXISTS idx_sections_amud ON sections(amud_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);