#!/usr/bin/env bun
/**
 * Generate section breakdowns for a tractate.
 *
 * Usage: bun scripts/generate-sections.js <masechet_id>
 *
 * Reads the Gemara JSON, divides each amud into 6 sections,
 * generates Hebrew names from the opening words, and inserts into DB.
 *
 * NOTE: The populate-amudim script stored Sefaria sequential keys as daf_number
 * and created both 'a' and 'b' rows per key. The textService formula works for
 * Berachos by coincidence. This script uses two strategies:
 * 1. Try the textService formula: (daf-2)*2 + 2 + (b?1:0)
 * 2. Try the raw daf_number as a direct Sefaria key
 * This handles both Berachos-style and all other tractates.
 */

import Database from 'bun:sqlite';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = resolve(__dirname, '../backend/db/shas_by_six.db');
const DATA_PATH = resolve(__dirname, '../backend/data/talmud-json');

const masechetId = parseInt(process.argv[2]);
if (!masechetId) {
  console.error('Usage: bun scripts/generate-sections.js <masechet_id>');
  process.exit(1);
}

const db = new Database(DB_PATH);
db.exec('PRAGMA foreign_keys = ON');

// Get masechet info
const masechet = db.query('SELECT * FROM masechtot WHERE id = ?').get(masechetId);
if (!masechet) {
  console.error(`Masechet ID ${masechetId} not found`);
  process.exit(1);
}

console.log(`Processing: ${masechet.name_english} (${masechet.name_hebrew})`);

// Load Gemara JSON
const gemaraPath = resolve(DATA_PATH, `${masechet.json_filename}.json`);
let gemaraData;
try {
  gemaraData = JSON.parse(readFileSync(gemaraPath, 'utf8'));
} catch (e) {
  console.error(`Failed to load ${gemaraPath}: ${e.message}`);
  process.exit(1);
}

const validSefariaKeys = new Set(Object.keys(gemaraData.text || {}));
console.log(`JSON has ${validSefariaKeys.size} Sefaria keys`);

// Get all amudim for this masechet
const amudim = db.query(
  'SELECT id, daf_number, amud_side FROM amudim WHERE masechet_id = ? ORDER BY daf_number, amud_side'
).all(masechetId);

console.log(`Found ${amudim.length} amudim in database`);

// Get amudim that already have sections
const amudimWithSections = new Set(
  db.query(
    'SELECT DISTINCT amud_id FROM sections WHERE amud_id IN (SELECT id FROM amudim WHERE masechet_id = ?)'
  ).all(masechetId).map(r => r.amud_id)
);

if (amudimWithSections.size > 0) {
  console.log(`Skipping ${amudimWithSections.size} amudim that already have sections`);
}

// Strip HTML tags
function stripHtml(html) {
  return html.replace(/<[^>]+>/g, '').trim();
}

// Get opening words from a segment
function getOpeningWords(segmentHtml, maxWords = 3) {
  const text = stripHtml(segmentHtml);
  const words = text.split(/\s+/).filter(w => w.length > 0);
  return words.slice(0, maxWords).join(' ');
}

// Generate section name from its segments
function generateSectionName(segments) {
  if (!segments || segments.length === 0) return 'חלק';
  const opening = getOpeningWords(segments[0], 3);
  return opening || 'חלק';
}

// Generate description
function generateDescription(segments) {
  if (!segments || segments.length === 0) return '';
  const firstText = stripHtml(segments[0] || '');
  const firstWords = firstText.split(/\s+/).slice(0, 6).join(' ');
  if (segments.length > 1) {
    const lastText = stripHtml(segments[segments.length - 1] || '');
    const lastWords = lastText.split(/\s+/).slice(-4).join(' ');
    return `${firstWords} ... ${lastWords}`;
  }
  return firstWords;
}

// Divide segments into 6 sections
function divideSections(segmentArray) {
  const total = segmentArray.length;
  if (total === 0) return [];

  const numSections = Math.min(6, total);
  const sections = [];
  const baseSize = Math.floor(total / numSections);
  const remainder = total % numSections;

  let currentIndex = 0;
  for (let i = 0; i < 6; i++) {
    if (i < numSections) {
      const size = baseSize + (i < remainder ? 1 : 0);
      sections.push({
        section_number: i + 1,
        start_segment: currentIndex,
        end_segment: currentIndex + size - 1,
        segments: segmentArray.slice(currentIndex, currentIndex + size)
      });
      currentIndex += size;
    } else {
      // Fewer segments than 6 - point extra sections to last segment
      sections.push({
        section_number: i + 1,
        start_segment: total - 1,
        end_segment: total - 1,
        segments: [segmentArray[total - 1]]
      });
    }
  }

  return sections;
}

// Resolve Sefaria key for a given DB amud row
function resolveSefariaKey(dafNumber, amudSide) {
  // Strategy 1: textService formula (works for Berachos etc. where daf_number = physical daf)
  const formulaKey = String((dafNumber - 2) * 2 + 2 + (amudSide === 'b' ? 1 : 0));
  if (validSefariaKeys.has(formulaKey)) {
    return formulaKey;
  }

  // Strategy 2: daf_number IS the Sefaria key (populate-amudim stored it directly)
  const directKey = String(dafNumber);
  if (validSefariaKeys.has(directKey)) {
    return directKey;
  }

  return null;
}

// Prepare insert statement
const insertStmt = db.prepare(`
  INSERT INTO sections (amud_id, section_number, name, description, start_segment, end_segment, created_by)
  VALUES (?, ?, ?, ?, ?, ?, 1)
`);

const allSections = [];
let processed = 0;
let skipped = 0;
const usedKeys = new Set(); // Track which Sefaria keys we've already processed (avoid duplicates from a/b ghost rows)

for (const amud of amudim) {
  if (amudimWithSections.has(amud.id)) {
    skipped++;
    continue;
  }

  const sefariaKey = resolveSefariaKey(amud.daf_number, amud.amud_side);

  if (!sefariaKey) {
    skipped++;
    continue;
  }

  // Avoid processing the same Sefaria key twice (from ghost a/b rows)
  if (usedKeys.has(sefariaKey)) {
    skipped++;
    continue;
  }
  usedKeys.add(sefariaKey);

  const pageContent = gemaraData.text[sefariaKey];
  if (!pageContent) {
    skipped++;
    continue;
  }

  const segmentKeys = Object.keys(pageContent).sort((a, b) => parseInt(a) - parseInt(b));
  const segmentArray = segmentKeys.map(k => pageContent[k]);

  if (segmentArray.length === 0) {
    skipped++;
    continue;
  }

  const sections = divideSections(segmentArray);

  for (const section of sections) {
    allSections.push({
      amud_id: amud.id,
      section_number: section.section_number,
      name: generateSectionName(section.segments),
      description: generateDescription(section.segments),
      start_segment: section.start_segment,
      end_segment: section.end_segment
    });
  }

  processed++;
}

// Insert all in one transaction
if (allSections.length > 0) {
  const insertMany = db.transaction((rows) => {
    for (const s of rows) {
      insertStmt.run(s.amud_id, s.section_number, s.name, s.description, s.start_segment, s.end_segment);
    }
  });

  try {
    insertMany(allSections);
    console.log(`\nDone!`);
    console.log(`  Processed: ${processed} amudim (${allSections.length} sections)`);
    console.log(`  Skipped: ${skipped}`);
  } catch (e) {
    console.error(`Transaction failed: ${e.message}`);
    process.exit(1);
  }
} else {
  console.log(`\nNo new sections to create. Skipped: ${skipped}`);
}

db.close();
