import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query, run, get } from '../src/config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.resolve(__dirname, '../data/talmud-json');

// Mapping of file names to database names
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

async function loadJsonFile(filePath) {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Error loading ${filePath}:`, error.message);
        return null;
    }
}

function processPageText(segments) {
    if (!segments) return '';
    
    if (typeof segments === 'string') {
        return segments;
    }
    
    if (Array.isArray(segments)) {
        return segments.map(item => processPageText(item)).join('\n');
    }
    
    if (typeof segments === 'object') {
        // Handle nested object structure recursively
        const result = [];
        for (const key of Object.keys(segments).sort((a, b) => parseInt(a) - parseInt(b))) {
            const value = segments[key];
            if (typeof value === 'string') {
                result.push(value);
            } else if (typeof value === 'object') {
                const subResult = processPageText(value);
                if (subResult) {
                    result.push(subResult);
                }
            }
        }
        return result.join('\n');
    }
    
    return String(segments);
}

async function importMasechet(fileBaseName, masechetName) {
    console.log(`\nImporting ${masechetName}...`);
    
    // Get masechet ID from database
    const masechet = await get(
        'SELECT id FROM masechtot WHERE name_english = ?',
        [masechetName]
    );
    
    if (!masechet) {
        console.log(`  ⚠️  Masechet ${masechetName} not found in database`);
        return;
    }
    
    // Load JSON files
    const gemaraPath = path.join(DATA_PATH, `${fileBaseName}.json`);
    const rashiPath = path.join(DATA_PATH, `${fileBaseName}-rashi.json`);
    const tosfosPath = path.join(DATA_PATH, `${fileBaseName}-tosafot.json`);
    
    const gemaraData = await loadJsonFile(gemaraPath);
    const rashiData = await loadJsonFile(rashiPath);
    const tosfosData = await loadJsonFile(tosfosPath);
    
    if (!gemaraData) {
        console.log(`  ⚠️  No Gemara data found for ${masechetName}`);
        return;
    }
    
    let importedCount = 0;
    
    // Process each page
    for (const [pageNum, pageContent] of Object.entries(gemaraData.text || {})) {
        const dafNumber = parseInt(pageNum);
        
        // Process side 'a' (first half of segments)
        if (pageContent) {
            const segments = Object.values(pageContent);
            const midpoint = Math.floor(segments.length / 2);
            
            // Side 'a' - first half
            const sideASegments = segments.slice(0, midpoint);
            const gemaraTextA = sideASegments.join('\n');
            const gemaraSegmentsA = JSON.stringify(sideASegments);

            const rashiTextA = rashiData?.text?.[pageNum]
                ? processPageText(rashiData.text[pageNum])
                : null;

            const tosfosTextA = tosfosData?.text?.[pageNum]
                ? processPageText(tosfosData.text[pageNum])
                : null;

            // Store both text (legacy) and segments (new) for backward compatibility
            await run(
                `INSERT OR REPLACE INTO amudim
                (masechet_id, daf_number, amud_side, gemara_text, rashi_text, tosfos_text, gemara_segments, updated_at)
                VALUES (?, ?, 'a', ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
                [masechet.id, dafNumber, gemaraTextA, rashiTextA, tosfosTextA, gemaraSegmentsA]
            );
            importedCount++;
            
            // Side 'b' - second half
            const sideBSegments = segments.slice(midpoint);
            const gemaraTextB = sideBSegments.join('\n');
            const gemaraSegmentsB = JSON.stringify(sideBSegments);

            const rashiTextB = rashiData?.text?.[pageNum]
                ? processPageText(rashiData.text[pageNum])
                : null;

            const tosfosTextB = tosfosData?.text?.[pageNum]
                ? processPageText(tosfosData.text[pageNum])
                : null;

            // Store both text (legacy) and segments (new) for backward compatibility
            await run(
                `INSERT OR REPLACE INTO amudim
                (masechet_id, daf_number, amud_side, gemara_text, rashi_text, tosfos_text, gemara_segments, updated_at)
                VALUES (?, ?, 'b', ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
                [masechet.id, dafNumber, gemaraTextB, rashiTextB, tosfosTextB, gemaraSegmentsB]
            );
            importedCount++;
        }
    }
    
    console.log(`  ✅ Imported ${importedCount} amudim for ${masechetName}`);
    return importedCount;
}

async function importAllData() {
    console.log('Starting data import from JSON files...');
    console.log(`Data directory: ${DATA_PATH}`);
    
    let totalImported = 0;
    
    for (const [fileBaseName, masechetName] of Object.entries(MASECHET_MAP)) {
        const count = await importMasechet(fileBaseName, masechetName);
        if (count) {
            totalImported += count;
        }
    }
    
    console.log(`\n✅ Import complete! Total amudim imported: ${totalImported}`);
    process.exit(0);
}

// Run import
importAllData().catch(error => {
    console.error('Import failed:', error);
    process.exit(1);
});