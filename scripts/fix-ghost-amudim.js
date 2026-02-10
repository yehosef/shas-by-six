#!/usr/bin/env node
/**
 * Migration: Fix ghost amudim
 *
 * Problem: populate-amudim.js created 2 rows per Sefaria key (one 'a', one 'b').
 * Each Sefaria key represents ONE amud side, so this doubled the row count.
 *
 * Two data models exist in the current DB:
 *
 * 1. PHYSICAL DAF model (Berachos, Makkos, Horayos, Meilah):
 *    daf_number = physical daf, amud_side is meaningful ('a' and 'b')
 *    Sections exist on BOTH 'a' and 'b' rows
 *    The formula maps correctly: (daf-2)*2+2+(b?1:0) → Sefaria key
 *    Ghost rows: rows where the formula maps to nonexistent keys
 *
 * 2. SEFARIA KEY model (all other tractates):
 *    daf_number = Sefaria key, amud_side is always paired (a+b per key)
 *    Sections exist on 'a' rows only (b rows are complete ghosts)
 *    textService uses directKey fallback to find text
 *
 * Target state: ALL tractates use physical daf model.
 * - For model 1: just delete ghost rows (formula-mapped to nonexistent keys)
 * - For model 2: remap 'a' rows to correct physical daf/side, delete 'b' ghosts
 */

import { query, run, get } from '../backend/src/config/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.resolve(__dirname, '../backend/data/talmud-json');

const MASECHET_MAP = {
    'berakhot': 'Berachos',
    'shabbat': 'Shabbos',
    'eruvin': 'Eruvin',
    'pesachim': 'Pesachim',
    'yoma': 'Yoma',
    'sukkah': 'Sukkah',
    'beitzah': 'Beitzah',
    'rosh_hashanah': 'Rosh Hashanah',
    'taanit': 'Taanis',
    'megillah': 'Megillah',
    'moed_katan': 'Moed Katan',
    'chagigah': 'Chagigah',
    'yevamot': 'Yevamos',
    'ketubot': 'Kesubos',
    'nedarim': 'Nedarim',
    'nazir': 'Nazir',
    'sotah': 'Sotah',
    'gittin': 'Gittin',
    'kiddushin': 'Kiddushin',
    'bava_kamma': 'Bava Kamma',
    'bava_metzia': 'Bava Metzia',
    'bava_batra': 'Bava Basra',
    'sanhedrin': 'Sanhedrin',
    'makkot': 'Makkos',
    'shevuot': 'Shevuos',
    'avodah_zarah': 'Avodah Zarah',
    'horayot': 'Horayos',
    'zevachim': 'Zevachim',
    'menachot': 'Menachos',
    'chullin': 'Chullin',
    'bekhorot': 'Bechoros',
    'arakhin': 'Arachin',
    'temurah': 'Temurah',
    'keritot': 'Keritos',
    'meilah': 'Meilah',
    'tamid': 'Tamid',
    'niddah': 'Niddah'
};

// Convert Sefaria key to physical daf + side
function keyToPhysical(sefariaKey) {
    const daf = Math.floor((sefariaKey - 2) / 2) + 2;
    const side = (sefariaKey % 2 === 0) ? 'a' : 'b';
    return { daf, side };
}

// Convert physical daf + side to Sefaria key
function physicalToKey(daf, side) {
    return (daf - 2) * 2 + 2 + (side === 'b' ? 1 : 0);
}

async function detectModel(masechetId) {
    // Check if 'b' rows have sections - if so, physical daf model is in use
    const bSections = await get(`
        SELECT COUNT(*) as cnt FROM sections s
        JOIN amudim a ON s.amud_id = a.id
        WHERE a.masechet_id = ? AND a.amud_side = 'b'
    `, [masechetId]);

    return bSections.cnt > 0 ? 'physical' : 'sefaria_key';
}

async function migrateMasechet(fileBaseName, masechetName) {
    const masechet = await get('SELECT id FROM masechtot WHERE name_english = ?', [masechetName]);
    if (!masechet) { console.log(`  ⚠️  Not in DB`); return null; }

    const gemaraPath = path.join(DATA_PATH, `${fileBaseName}.json`);
    if (!fs.existsSync(gemaraPath)) { console.log(`  ⚠️  No JSON data`); return null; }

    const gemaraData = JSON.parse(fs.readFileSync(gemaraPath, 'utf8'));
    const sefariaKeys = new Set(Object.keys(gemaraData.text || {}).map(Number));

    const currentAmudim = await query(
        'SELECT * FROM amudim WHERE masechet_id = ? ORDER BY daf_number, amud_side',
        [masechet.id]
    );

    const model = await detectModel(masechet.id);
    console.log(`  Model: ${model}, Current rows: ${currentAmudim.length}, Sefaria keys: ${sefariaKeys.size}`);

    let stats = { deleted: 0, remapped: 0, sectionsPreserved: 0 };

    if (model === 'physical') {
        // Physical daf model: rows with sections on both a and b
        // Ghost rows are those where formula maps to nonexistent Sefaria key
        for (const amud of currentAmudim) {
            const key = physicalToKey(amud.daf_number, amud.amud_side);
            if (!sefariaKeys.has(key)) {
                // This is a ghost row - check for data
                const sectionCount = await get('SELECT COUNT(*) as cnt FROM sections WHERE amud_id = ?', [amud.id]);
                if (sectionCount.cnt > 0) {
                    console.log(`  ⚠️  Ghost row ${amud.daf_number}${amud.amud_side} has ${sectionCount.cnt} sections (orphaned)`);
                }
                await run('DELETE FROM user_progress WHERE section_id IN (SELECT id FROM sections WHERE amud_id = ?)', [amud.id]);
                await run('DELETE FROM sections WHERE amud_id = ?', [amud.id]);
                await run('DELETE FROM amudim WHERE id = ?', [amud.id]);
                stats.deleted++;
            }
        }
    } else {
        // Sefaria key model: daf_number = Sefaria key, a/b pairs per key
        // 'a' rows have the data, 'b' rows are pure ghosts

        // Step 1: Delete all 'b' rows (they have no sections)
        for (const amud of currentAmudim) {
            if (amud.amud_side === 'b') {
                await run('DELETE FROM amudim WHERE id = ?', [amud.id]);
                stats.deleted++;
            }
        }

        // Step 2: Remap 'a' rows from (sefariaKey, 'a') to correct physical (daf, side)
        const aRows = currentAmudim.filter(a => a.amud_side === 'a');

        // Use negative temp IDs to avoid UNIQUE constraint violations during remap
        for (const amud of aRows) {
            const sefariaKey = amud.daf_number; // In this model, daf_number IS the key
            if (!sefariaKeys.has(sefariaKey)) {
                // This 'a' row is also a ghost (shouldn't happen if populate was consistent, but handle it)
                await run('DELETE FROM user_progress WHERE section_id IN (SELECT id FROM sections WHERE amud_id = ?)', [amud.id]);
                await run('DELETE FROM sections WHERE amud_id = ?', [amud.id]);
                await run('DELETE FROM amudim WHERE id = ?', [amud.id]);
                stats.deleted++;
                continue;
            }

            const { daf, side } = keyToPhysical(sefariaKey);

            // Check if already correct
            if (amud.daf_number === daf && amud.amud_side === side) continue;

            // Temp: use negative daf to avoid constraint
            await run('UPDATE amudim SET daf_number = ?, amud_side = ? WHERE id = ?',
                [-amud.id, side, amud.id]);
            stats.remapped++;
        }

        // Now set final daf numbers
        if (stats.remapped > 0) {
            const tempRows = await query(
                'SELECT id, amud_side FROM amudim WHERE masechet_id = ? AND daf_number < 0',
                [masechet.id]
            );
            for (const row of tempRows) {
                // Recover the original Sefaria key from the row's sections or by looking up what it was
                // Actually we stored -id as daf_number, so we need to recover the correct daf
                // The amud_side is already set correctly. We need to find which Sefaria key this was.
                // Since we set side correctly, and we know the mapping, we can find the key from the aRows
                const original = aRows.find(a => a.id === row.id);
                if (original) {
                    const { daf } = keyToPhysical(original.daf_number);
                    await run('UPDATE amudim SET daf_number = ? WHERE id = ?', [daf, row.id]);
                }
            }
        }

        // Count preserved sections
        const sectionCount = await get(
            'SELECT COUNT(*) as cnt FROM sections s JOIN amudim a ON s.amud_id = a.id WHERE a.masechet_id = ?',
            [masechet.id]
        );
        stats.sectionsPreserved = sectionCount.cnt;
    }

    console.log(`  Deleted: ${stats.deleted}, Remapped: ${stats.remapped}, Sections preserved: ${stats.sectionsPreserved}`);
    return stats;
}

async function fixBerachos9aMissingSection() {
    console.log('\nChecking Berachos 9a for missing section...');

    const amud = await get(`
        SELECT a.id, a.daf_number, a.amud_side, COUNT(s.id) as section_count
        FROM amudim a
        LEFT JOIN sections s ON a.id = s.amud_id
        WHERE a.masechet_id = (SELECT id FROM masechtot WHERE name_english = 'Berachos')
        AND a.daf_number = 9 AND a.amud_side = 'a'
        GROUP BY a.id
    `);

    if (!amud) {
        console.log('  Berachos 9a not found');
        return;
    }

    if (amud.section_count >= 6) {
        console.log(`  Berachos 9a already has ${amud.section_count} sections`);
        return;
    }

    console.log(`  Berachos 9a has ${amud.section_count} sections, needs 6`);

    const existing = await query(
        'SELECT section_number, start_segment, end_segment FROM sections WHERE amud_id = ? ORDER BY section_number',
        [amud.id]
    );

    const existingNumbers = new Set(existing.map(s => s.section_number));
    const missing = [];
    for (let i = 1; i <= 6; i++) {
        if (!existingNumbers.has(i)) missing.push(i);
    }

    if (missing.length === 0) return;

    console.log(`  Missing section numbers: ${missing.join(', ')}`);

    const { getAmudText } = await import('../backend/src/services/textService.js');
    const masechet = await get("SELECT json_filename FROM masechtot WHERE name_english = 'Berachos'");
    const textData = getAmudText(masechet.json_filename, 9, 'a');

    if (!textData?.gemara_segments) {
        console.log('  Could not load text for Berachos 9a');
        return;
    }

    const totalSegments = textData.gemara_segments.length;
    const maxEnd = Math.max(...existing.map(s => s.end_segment));

    for (const num of missing) {
        const startSeg = maxEnd + 1;
        const endSeg = totalSegments - 1;
        if (startSeg > endSeg) {
            console.log(`  Section ${num}: no segments remaining`);
            continue;
        }
        await run(
            'INSERT INTO sections (amud_id, section_number, name, start_segment, end_segment) VALUES (?, ?, ?, ?, ?)',
            [amud.id, num, `Section ${num}`, startSeg, endSeg]
        );
        console.log(`  ✅ Inserted section ${num} (segments ${startSeg}-${endSeg})`);
    }
}

async function main() {
    console.log('=== Ghost Amudim Migration ===\n');

    let totalDeleted = 0;
    let totalRemapped = 0;

    for (const [fileBaseName, masechetName] of Object.entries(MASECHET_MAP)) {
        console.log(`\n${masechetName}:`);
        const stats = await migrateMasechet(fileBaseName, masechetName);
        if (stats) {
            totalDeleted += stats.deleted;
            totalRemapped += stats.remapped;
        }
    }

    await fixBerachos9aMissingSection();

    // Verify
    const totalAmudim = await get('SELECT COUNT(*) as count FROM amudim');
    const totalSections = await get('SELECT COUNT(*) as count FROM sections');
    const bRowCount = await get("SELECT COUNT(*) as count FROM amudim WHERE amud_side = 'b'");

    console.log(`\n=== Migration Complete ===`);
    console.log(`Deleted: ${totalDeleted} ghost rows`);
    console.log(`Remapped: ${totalRemapped} rows to physical daf model`);
    console.log(`Final: ${totalAmudim.count} amudim (${bRowCount.count} 'b' rows), ${totalSections.count} sections`);

    process.exit(0);
}

main().catch(error => {
    console.error('Migration failed:', error);
    process.exit(1);
});
