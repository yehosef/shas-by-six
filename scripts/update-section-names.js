#!/usr/bin/env bun
/**
 * Update section names and descriptions from a JSON file.
 *
 * Usage: bun scripts/update-section-names.js <json_file>
 *
 * JSON format: array of { section_id, name, description }
 */

import Database from 'bun:sqlite';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = resolve(__dirname, '../backend/db/shas_by_six.db');

const jsonFile = process.argv[2];
if (!jsonFile) {
  console.error('Usage: bun scripts/update-section-names.js <json_file>');
  process.exit(1);
}

const db = new Database(DB_PATH);
db.exec('PRAGMA foreign_keys = ON');

let updates;
try {
  const raw = readFileSync(resolve(jsonFile), 'utf8');
  // Handle potential markdown code fences in the JSON file
  const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  updates = JSON.parse(cleaned);
} catch (e) {
  console.error(`Failed to parse ${jsonFile}: ${e.message}`);
  process.exit(1);
}

if (!Array.isArray(updates)) {
  console.error('JSON must be an array of { section_id, name, description }');
  process.exit(1);
}

const updateStmt = db.prepare(`
  UPDATE sections SET name = ?, description = ?, updated_at = CURRENT_TIMESTAMP
  WHERE id = ?
`);

const updateAll = db.transaction((rows) => {
  let updated = 0;
  let skipped = 0;
  for (const row of rows) {
    if (!row.section_id || !row.name) {
      skipped++;
      continue;
    }
    const result = updateStmt.run(row.name, row.description || '', row.section_id);
    if (result.changes > 0) {
      updated++;
    } else {
      console.warn(`  Section ${row.section_id} not found`);
      skipped++;
    }
  }
  return { updated, skipped };
});

try {
  const { updated, skipped } = updateAll(updates);
  console.log(`Done! Updated: ${updated}, Skipped: ${skipped}`);
} catch (e) {
  console.error(`Update failed: ${e.message}`);
  process.exit(1);
}

db.close();
