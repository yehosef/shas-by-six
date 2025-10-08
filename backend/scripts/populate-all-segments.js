import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query, run, get } from '../src/config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.resolve(__dirname, '../data/talmud-json');

// Helper to process commentary into a map of gemara_segment_index -> commentary_text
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

async function populateBerachosSegments() {
    console.log('Populating segment data for Berachos...\n');

    // Load JSON files
    const gemaraPath = path.join(DATA_PATH, 'berakhot.json');
    const rashiPath = path.join(DATA_PATH, 'berakhot-rashi.json');
    const tosfosPath = path.join(DATA_PATH, 'berakhot-tosafot.json');

    const gemaraData = JSON.parse(fs.readFileSync(gemaraPath, 'utf8'));
    const rashiData = JSON.parse(fs.readFileSync(rashiPath, 'utf8'));
    const tosfosData = JSON.parse(fs.readFileSync(tosfosPath, 'utf8'));

    // Get masechet ID
    const masechet = await get('SELECT id FROM masechtot WHERE name_english = ?', ['Berachos']);

    let updateCount = 0;

    // Process each page in the Gemara data
    for (const [pageNum, pageContent] of Object.entries(gemaraData.text || {})) {
        const dafNumber = parseInt(pageNum);

        if (!pageContent) continue;

        const segments = Object.values(pageContent);
        const midpoint = Math.floor(segments.length / 2);

        // Get commentary for this daf
        const rashiDaf = rashiData.text?.[pageNum];
        const tosfosDaf = tosfosData.text?.[pageNum];

        const rashiMap = processCommentarySegments(rashiDaf);
        const tosfosMap = processCommentarySegments(tosfosDaf);

        // Process side 'a' (first half)
        const sideASegments = segments.slice(0, midpoint);
        const gemaraSegmentsA = JSON.stringify(sideASegments);

        // Rashi and Tosafot for 'a' side (segments 0 to midpoint-1)
        const rashiA = {};
        const tosfosA = {};
        for (let i = 0; i < midpoint; i++) {
            if (rashiMap[i.toString()]) rashiA[i.toString()] = rashiMap[i.toString()];
            if (tosfosMap[i.toString()]) tosfosA[i.toString()] = tosfosMap[i.toString()];
        }

        await run(
            `UPDATE amudim
             SET gemara_segments = ?, rashi_segments = ?, tosfos_segments = ?, updated_at = CURRENT_TIMESTAMP
             WHERE masechet_id = ? AND daf_number = ? AND amud_side = 'a'`,
            [gemaraSegmentsA, JSON.stringify(rashiA), JSON.stringify(tosfosA), masechet.id, dafNumber]
        );
        updateCount++;

        // Process side 'b' (second half)
        const sideBSegments = segments.slice(midpoint);
        const gemaraSegmentsB = JSON.stringify(sideBSegments);

        // Rashi and Tosafot for 'b' side (remap segments midpoint to end as 0 to ...)
        const rashiB = {};
        const tosfosB = {};
        for (let i = midpoint; i < segments.length; i++) {
            const newIndex = (i - midpoint).toString();
            if (rashiMap[i.toString()]) rashiB[newIndex] = rashiMap[i.toString()];
            if (tosfosMap[i.toString()]) tosfosB[newIndex] = tosfosMap[i.toString()];
        }

        await run(
            `UPDATE amudim
             SET gemara_segments = ?, rashi_segments = ?, tosfos_segments = ?, updated_at = CURRENT_TIMESTAMP
             WHERE masechet_id = ? AND daf_number = ? AND amud_side = 'b'`,
            [gemaraSegmentsB, JSON.stringify(rashiB), JSON.stringify(tosfosB), masechet.id, dafNumber]
        );
        updateCount++;

        if (dafNumber % 10 === 0) {
            console.log(`✅ Processed daf ${dafNumber}...`);
        }
    }

    console.log(`\n✅ Updated ${updateCount} amudim with segment data`);
    process.exit(0);
}

populateBerachosSegments().catch(error => {
    console.error('Error:', error);
    process.exit(1);
});
