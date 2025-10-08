import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query, run, get } from '../src/config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.resolve(__dirname, '../data/talmud-json');

// Mapping of file names to database names (from import-json-data.js)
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

async function importMasechet(fileBaseName, masechetName) {
    console.log(`\n=== Importing ${masechetName} ===`);

    // Get masechet ID
    const masechet = await get('SELECT id FROM masechtot WHERE name_english = ?', [masechetName]);

    if (!masechet) {
        console.log(`  ⚠️  Masechet ${masechetName} not found in database`);
        return 0;
    }

    // Load JSON files
    const gemaraPath = path.join(DATA_PATH, `${fileBaseName}.json`);
    const rashiPath = path.join(DATA_PATH, `${fileBaseName}-rashi.json`);
    const tosfosPath = path.join(DATA_PATH, `${fileBaseName}-tosafot.json`);

    if (!fs.existsSync(gemaraPath)) {
        console.log(`  ⚠️  No JSON file found: ${fileBaseName}.json`);
        return 0;
    }

    const gemaraData = JSON.parse(fs.readFileSync(gemaraPath, 'utf8'));
    const rashiData = fs.existsSync(rashiPath) ? JSON.parse(fs.readFileSync(rashiPath, 'utf8')) : { text: {} };
    const tosfosData = fs.existsSync(tosfosPath) ? JSON.parse(fs.readFileSync(tosfosPath, 'utf8')) : { text: {} };

    let updateCount = 0;

    // Process each JSON page
    for (const [jsonPageNum, pageContent] of Object.entries(gemaraData.text || {})) {
        const pageNum = parseInt(jsonPageNum);

        if (!pageContent) continue;

        // Calculate daf number and side
        // JSON pages go 2,3,4,5,6,7... → Daf/Amud go 2a,2b,3a,3b,4a,4b...
        const offsetPage = pageNum - 2; // 0, 1, 2, 3, 4, 5...
        const dafNumber = Math.floor(offsetPage / 2) + 2; // 2, 2, 3, 3, 4, 4...
        const amudSide = offsetPage % 2 === 0 ? 'a' : 'b'; // a, b, a, b...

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
    }

    console.log(`  ✅ Imported ${updateCount} amudim`);
    return updateCount;
}

async function importAll() {
    console.log('=== IMPORTING ALL MASECHTOT ===\n');
    console.log('Using correct mapping: 1 JSON page = 1 amud side\n');

    let totalImported = 0;
    let successCount = 0;

    for (const [fileBaseName, masechetName] of Object.entries(MASECHET_MAP)) {
        try {
            const count = await importMasechet(fileBaseName, masechetName);
            if (count > 0) {
                totalImported += count;
                successCount++;
            }
        } catch (error) {
            console.error(`  ❌ Error importing ${masechetName}:`, error.message);
        }
    }

    console.log(`\n\n=== IMPORT COMPLETE ===`);
    console.log(`Successfully imported: ${successCount}/${Object.keys(MASECHET_MAP).length} masechtot`);
    console.log(`Total amudim imported: ${totalImported}`);
    console.log(`\n✅ All available Talmud text is now ready for learning!`);

    process.exit(0);
}

importAll().catch(error => {
    console.error('Import failed:', error);
    process.exit(1);
});
