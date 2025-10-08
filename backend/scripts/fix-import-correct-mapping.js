import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query, run, get } from '../src/config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.resolve(__dirname, '../data/talmud-json');

// Helper to process commentary
function processCommentarySegments(commentaryData) {
    if (!commentaryData) return {};

    const commentaryMap = {};
    const sortedKeys = Object.keys(commentaryData).sort((a, b) => parseInt(a) - parseInt(b));

    for (const gemaraSegmentKey of sortedKeys) {
        const subsegments = commentaryData[gemaraSegmentKey];

        if (typeof subsegments === 'string') {
            commentaryMap[gemaraSegmentKey] = [subsegments];
        } else if (typeof subsegments === 'object') {
            const sortedSubKeys = Object.keys(subsegments).sort((a, b) => parseInt(a) - parseInt(b));
            const textArray = [];
            for (const subKey of sortedSubKeys) {
                if (subsegments[subKey]) {
                    textArray.push(subsegments[subKey]);
                }
            }
            commentaryMap[gemaraSegmentKey] = textArray;
        }
    }

    return commentaryMap;
}

async function correctImport() {
    console.log('=== CORRECT IMPORT: One JSON page = One Amud ===\n');

    // Load JSON files
    const gemaraPath = path.join(DATA_PATH, 'berakhot.json');
    const rashiPath = path.join(DATA_PATH, 'berakhot-rashi.json');
    const tosfosPath = path.join(DATA_PATH, 'berakhot-tosafot.json');

    const gemaraData = JSON.parse(fs.readFileSync(gemaraPath, 'utf8'));
    const rashiData = JSON.parse(fs.readFileSync(rashiPath, 'utf8'));
    const tosfosData = JSON.parse(fs.readFileSync(tosfosPath, 'utf8'));

    // Get masechet ID
    const masechet = await get('SELECT id FROM masechtot WHERE name_english = ?', ['Berachos']);

    console.log('Step 1: Clear all segment data...');
    await run(`
        UPDATE amudim
        SET gemara_segments = NULL,
            rashi_segments = NULL,
            tosfos_segments = NULL,
            gemara_text = NULL,
            rashi_text = NULL,
            tosfos_text = NULL,
            updated_at = CURRENT_TIMESTAMP
        WHERE masechet_id = ?
    `, [masechet.id]);
    console.log('✅ Cleared\n');

    let updateCount = 0;

    console.log('Step 2: Import with CORRECT mapping (JSON page N → amud based on odd/even)...\n');

    // Process each JSON page
    for (const [jsonPageNum, pageContent] of Object.entries(gemaraData.text || {})) {
        const pageNum = parseInt(jsonPageNum);

        if (!pageContent) continue;

        // CORRECT MAPPING:
        // JSON page 2 (first page) = Daf 2 Amud A
        // JSON page 3 (second page) = Daf 2 Amud B
        // JSON page 4 (third page) = Daf 3 Amud A
        // JSON page 5 (fourth page) = Daf 3 Amud B
        // Pattern: JSON pages go 2,3,4,5,6,7...
        //          Daf/Amud go 2a,2b,3a,3b,4a,4b...

        // Calculate daf number and side
        const offsetPage = pageNum - 2; // 0, 1, 2, 3, 4, 5...
        const dafNumber = Math.floor(offsetPage / 2) + 2; // 2, 2, 3, 3, 4, 4...
        const amudSide = offsetPage % 2 === 0 ? 'a' : 'b'; // a, b, a, b, a, b...

        // Get all segments for this page (no splitting!)
        const segments = Object.values(pageContent);
        const gemaraSegmentsJson = JSON.stringify(segments);

        // Get commentary for this page
        const rashiPage = rashiData.text?.[jsonPageNum];
        const tosfosPage = tosfosData.text?.[jsonPageNum];

        const rashiMap = processCommentarySegments(rashiPage);
        const tosfosMap = processCommentarySegments(tosfosPage);

        // Update the amud
        await run(
            `UPDATE amudim
             SET gemara_segments = ?, rashi_segments = ?, tosfos_segments = ?, updated_at = CURRENT_TIMESTAMP
             WHERE masechet_id = ? AND daf_number = ? AND amud_side = ?`,
            [gemaraSegmentsJson, JSON.stringify(rashiMap), JSON.stringify(tosfosMap), masechet.id, dafNumber, amudSide]
        );

        updateCount++;

        if (dafNumber <= 5 || dafNumber % 20 === 0) {
            console.log(`✅ JSON page ${jsonPageNum} → Berachos ${dafNumber}${amudSide} (${segments.length} segments)`);
        }
    }

    console.log(`\n✅ Successfully imported ${updateCount} amudim with CORRECT mapping!`);
    console.log('\nMapping: JSON page N → Daf and Amud calculated from (N-2)');
    console.log('  JSON 2 → 2a, JSON 3 → 2b, JSON 4 → 3a, JSON 5 → 3b, etc.\n');

    process.exit(0);
}

correctImport().catch(error => {
    console.error('Error:', error);
    process.exit(1);
});
