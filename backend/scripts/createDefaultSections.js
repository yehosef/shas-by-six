import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import sqlite3 from 'sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, '../db/shas_by_six.db');
const dataPath = path.resolve(__dirname, '../data/talmud-json');

const db = new sqlite3.Database(dbPath);

// Promisify database operations
const dbAll = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

const dbRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
};

async function createSections() {
    // Get all amudim with their masechet info
    const amudim = await dbAll(`
        SELECT a.id, a.masechet_id, a.daf_number, a.amud_side, m.json_filename
        FROM amudim a
        JOIN masechtot m ON a.masechet_id = m.id
        ORDER BY a.masechet_id, a.daf_number, a.amud_side
    `);

    console.log(`Found ${amudim.length} amudim to process`);

    let sectionsCreated = 0;
    let skippedNoText = 0;

    for (const amud of amudim) {
    // Load the JSON file to get segment count
    const jsonFile = path.join(dataPath, `${amud.json_filename}.json`);

    if (!fs.existsSync(jsonFile)) {
        console.log(`Skipping ${amud.json_filename} ${amud.daf_number}${amud.amud_side} - JSON file not found`);
        skippedNoText++;
        continue;
    }

    const data = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));

    // Convert physical daf+side to Sefaria JSON key
    // Sefaria uses sequential numbering: 2=2a, 3=2b, 4=3a, 5=3b, etc.
    const sefariaKey = String((amud.daf_number - 2) * 2 + 2 + (amud.amud_side === 'b' ? 1 : 0));
    const dafText = data.text?.[sefariaKey];

    if (!dafText) {
        console.log(`Skipping ${amud.json_filename} ${amud.daf_number}${amud.amud_side} - no text for Sefaria key ${sefariaKey}`);
        skippedNoText++;
        continue;
    }

    const totalSegments = Object.keys(dafText).length;

    if (totalSegments === 0) {
        console.log(`Skipping ${amud.json_filename} ${amud.daf_number}${amud.amud_side} - no segments`);
        skippedNoText++;
        continue;
    }

    // Each Sefaria key already represents one amud side - no splitting needed!
    const startSegment = 0;
    const endSegment = totalSegments - 1;
    const segmentCount = totalSegments;

    // Create 6 sections for this amud, distributing segments as evenly as possible
    // For N segments into 6 sections: some get floor(N/6), others get ceil(N/6)
    const baseSize = Math.floor(segmentCount / 6);
    const remainder = segmentCount % 6;
    // First 'remainder' sections get (baseSize + 1), rest get baseSize

    let currentSegment = startSegment;

    for (let sectionNum = 1; sectionNum <= 6; sectionNum++) {
        const sectionSize = sectionNum <= remainder ? baseSize + 1 : baseSize;

        // Skip sections with no segments (happens when segmentCount < 6)
        if (sectionSize === 0) {
            continue;
        }

        const sectionStart = currentSegment;
        const sectionEnd = currentSegment + sectionSize - 1;

        // Insert section
        await dbRun(`
            INSERT INTO sections (amud_id, section_number, name, start_segment, end_segment, created_by)
            VALUES (?, ?, ?, ?, ?, 1)
        `, [
            amud.id,
            sectionNum,
            `Section ${sectionNum}`,
            sectionStart,
            sectionEnd
        ]);

        currentSegment += sectionSize;
        sectionsCreated++;
    }

    console.log(`Created 6 sections for ${amud.json_filename} ${amud.daf_number}${amud.amud_side} (segments ${startSegment}-${endSegment})`);
}

    console.log(`\nDone! Created ${sectionsCreated} sections`);
    console.log(`Skipped ${skippedNoText} amudim with no text`);

    db.close();
}

createSections().catch(err => {
    console.error('Error:', err);
    db.close();
    process.exit(1);
});
