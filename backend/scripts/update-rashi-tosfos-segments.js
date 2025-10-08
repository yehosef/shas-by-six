import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { get, run } from '../src/config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.resolve(__dirname, '../data/talmud-json');

// Helper to process commentary into a map of gemara_segment_index -> commentary_text
// The JSON has structure like: { "0": { "0": "text1", "1": "text2" }, "2": { "0": "text3" } }
// Where the outer key is the Gemara segment number
function processCommentarySegments(commentaryData) {
    if (!commentaryData) return {};

    const commentaryMap = {};

    // Sort keys numerically to maintain order
    const sortedKeys = Object.keys(commentaryData).sort((a, b) => parseInt(a) - parseInt(b));

    for (const gemaraSegmentKey of sortedKeys) {
        const subsegments = commentaryData[gemaraSegmentKey];

        if (typeof subsegments === 'string') {
            commentaryMap[gemaraSegmentKey] = [subsegments];
        } else if (typeof subsegments === 'object') {
            // Flatten subsegments into an array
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

async function updateBerachosDaf2() {
    // Load Rashi and Tosafot JSON files
    const rashiPath = path.join(DATA_PATH, 'berakhot-rashi.json');
    const tosfosPath = path.join(DATA_PATH, 'berakhot-tosafot.json');

    const rashiData = JSON.parse(fs.readFileSync(rashiPath, 'utf8'));
    const tosfosData = JSON.parse(fs.readFileSync(tosfosPath, 'utf8'));

    // Get commentary for daf 2
    const rashiDaf2 = rashiData.text['2'];
    const tosfosDaf2 = tosfosData.text['2'];

    console.log('\n=== Processing Rashi and Tosafot for Daf 2 ===\n');

    // Process into maps of gemara_segment -> commentary_text
    const rashiMap = processCommentarySegments(rashiDaf2);
    const tosfosMap = processCommentarySegments(tosfosDaf2);

    console.log(`Rashi commentary for segments: ${Object.keys(rashiMap).join(', ')}`);
    console.log(`Tosafot commentary for segments: ${Object.keys(tosfosMap).join(', ')}`);

    // Store as JSON objects (keyed by Gemara segment index)
    // For 2a and 2b, we'll store the same full map since the Gemara segments
    // are numbered per daf (not per amud side)
    const rashiSegments2a = rashiMap;
    const rashiSegments2b = rashiMap;
    const tosfosSegments2a = tosfosMap;
    const tosfosSegments2b = tosfosMap;

    console.log(`\nStoring commentary maps for both 2a and 2b (keyed by Gemara segment index)`);

    // Get amud IDs
    const amud2a = await get(
        'SELECT id FROM amudim WHERE masechet_id = 1 AND daf_number = 2 AND amud_side = ?',
        ['a']
    );

    const amud2b = await get(
        'SELECT id FROM amudim WHERE masechet_id = 1 AND daf_number = 2 AND amud_side = ?',
        ['b']
    );

    if (!amud2a || !amud2b) {
        console.error('Could not find amudim for Berachos 2a/2b');
        return;
    }

    // Update 2a
    console.log('\n=== Updating Berachos 2a ===');
    await run(
        'UPDATE amudim SET rashi_segments = ?, tosfos_segments = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [JSON.stringify(rashiSegments2a), JSON.stringify(tosfosSegments2a), amud2a.id]
    );
    console.log('✅ Updated 2a');

    // Update 2b
    console.log('\n=== Updating Berachos 2b ===');
    await run(
        'UPDATE amudim SET rashi_segments = ?, tosfos_segments = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [JSON.stringify(rashiSegments2b), JSON.stringify(tosfosSegments2b), amud2b.id]
    );
    console.log('✅ Updated 2b');

    console.log('\nDone!');
}

updateBerachosDaf2().catch(error => {
    console.error('Error:', error);
    process.exit(1);
});
