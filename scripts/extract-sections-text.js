#!/usr/bin/env bun
/**
 * Extract section text for a tractate into a readable format for LLM naming.
 *
 * Usage: bun scripts/extract-sections-text.js <masechet_id> [start_section_id] [end_section_id]
 *
 * Outputs a text file at scripts/output/<masechet_name>-sections.txt
 * with each section's content in a structured format.
 */

import Database from 'bun:sqlite';
import { readFileSync, mkdirSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = resolve(__dirname, '../backend/db/shas_by_six.db');
const DATA_PATH = resolve(__dirname, '../backend/data/talmud-json');
const OUTPUT_PATH = resolve(__dirname, 'output');

mkdirSync(OUTPUT_PATH, { recursive: true });

const masechetId = parseInt(process.argv[2]);
const startSectionId = process.argv[3] ? parseInt(process.argv[3]) : null;
const endSectionId = process.argv[4] ? parseInt(process.argv[4]) : null;

if (!masechetId) {
  console.error('Usage: bun scripts/extract-sections-text.js <masechet_id> [start_section_id] [end_section_id]');
  process.exit(1);
}

const db = new Database(DB_PATH);

const masechet = db.query('SELECT * FROM masechtot WHERE id = ?').get(masechetId);
if (!masechet) {
  console.error(`Masechet ID ${masechetId} not found`);
  process.exit(1);
}

// Load Gemara JSON
const gemaraPath = resolve(DATA_PATH, `${masechet.json_filename}.json`);
const gemaraData = JSON.parse(readFileSync(gemaraPath, 'utf8'));
const validSefariaKeys = new Set(Object.keys(gemaraData.text || {}));

function resolveSefariaKey(dafNumber, amudSide) {
  const formulaKey = String((dafNumber - 2) * 2 + 2 + (amudSide === 'b' ? 1 : 0));
  if (validSefariaKeys.has(formulaKey)) return formulaKey;
  const directKey = String(dafNumber);
  if (validSefariaKeys.has(directKey)) return directKey;
  return null;
}

function stripHtml(html) {
  return html.replace(/<[^>]+>/g, '').trim();
}

// Get sections with amud info
let query = `
  SELECT s.id as section_id, s.section_number, s.name, s.start_segment, s.end_segment,
         a.id as amud_id, a.daf_number, a.amud_side
  FROM sections s
  JOIN amudim a ON s.amud_id = a.id
  WHERE a.masechet_id = ?
`;
const params = [masechetId];

if (startSectionId && endSectionId) {
  query += ' AND s.id BETWEEN ? AND ?';
  params.push(startSectionId, endSectionId);
}

query += ' ORDER BY a.daf_number, a.amud_side, s.section_number';

const sections = db.query(query).all(...params);

let output = '';
let currentAmudKey = '';
let amudCount = 0;

for (const section of sections) {
  const amudKey = `${section.daf_number}${section.amud_side}`;

  if (amudKey !== currentAmudKey) {
    currentAmudKey = amudKey;
    amudCount++;
    output += `\n${'='.repeat(60)}\n`;
    output += `AMUD: Daf ${section.daf_number}${section.amud_side} (amud_id: ${section.amud_id})\n`;
    output += `${'='.repeat(60)}\n`;
  }

  const sefariaKey = resolveSefariaKey(section.daf_number, section.amud_side);
  if (!sefariaKey) {
    output += `\nSection ${section.section_number} (id: ${section.section_id}) - NO TEXT FOUND\n`;
    continue;
  }

  const pageContent = gemaraData.text[sefariaKey];
  if (!pageContent) {
    output += `\nSection ${section.section_number} (id: ${section.section_id}) - NO PAGE CONTENT\n`;
    continue;
  }

  const segmentKeys = Object.keys(pageContent).sort((a, b) => parseInt(a) - parseInt(b));
  const allSegments = segmentKeys.map(k => pageContent[k]);
  const sectionSegments = allSegments.slice(section.start_segment, section.end_segment + 1);

  output += `\nSection ${section.section_number} (id: ${section.section_id}, segments ${section.start_segment}-${section.end_segment}):\n`;
  output += `---\n`;

  for (let i = 0; i < sectionSegments.length; i++) {
    const text = stripHtml(sectionSegments[i]);
    // Truncate very long segments to 300 chars
    const truncated = text.length > 300 ? text.substring(0, 300) + '...' : text;
    output += `[${section.start_segment + i}] ${truncated}\n`;
  }
  output += `---\n`;
}

const suffix = startSectionId ? `-${startSectionId}-${endSectionId}` : '';
const outputFile = resolve(OUTPUT_PATH, `${masechet.json_filename}${suffix}-sections.txt`);
writeFileSync(outputFile, output);
console.log(`Wrote ${sections.length} sections (${amudCount} amudim) to ${outputFile}`);

db.close();
