import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.resolve(__dirname, '../../data/talmud-json');

// In-memory cache for loaded JSON files
const textCache = new Map();

// Mapping of database names to file names
const MASECHET_FILE_MAP = {
    'Berachos': 'berakhot',
    'Shabbos': 'shabbat',
    'Eruvin': 'eruvin',
    'Pesachim': 'pesachim',
    'Yoma': 'yoma',
    'Sukkah': 'sukkah',
    'Beitzah': 'beitzah',
    'Rosh Hashanah': 'rosh_hashanah',
    'Taanis': 'taanit',
    'Megillah': 'megillah',
    'Moed Katan': 'moed_katan',
    'Chagigah': 'chagigah',
    'Yevamos': 'yevamot',
    'Kesubos': 'ketubot',
    'Nedarim': 'nedarim',
    'Nazir': 'nazir',
    'Sotah': 'sotah',
    'Gittin': 'gittin',
    'Kiddushin': 'kiddushin',
    'Bava Kamma': 'bava_kamma',
    'Bava Metzia': 'bava_metzia',
    'Bava Basra': 'bava_batra',
    'Sanhedrin': 'sanhedrin',
    'Makkos': 'makkot',
    'Shevuos': 'shevuot',
    'Avodah Zarah': 'avodah_zarah',
    'Horayos': 'horayot',
    'Zevachim': 'zevachim',
    'Menachos': 'menachot',
    'Chullin': 'chullin',
    'Bechoros': 'bekhorot',
    'Arachin': 'arakhin',
    'Temurah': 'temurah',
    'Keritos': 'keritot',
    'Meilah': 'meilah',
    'Tamid': 'tamid',
    'Niddah': 'niddah'
};

// Load a JSON file and cache it
function loadJsonFile(filePath) {
    if (textCache.has(filePath)) {
        return textCache.get(filePath);
    }

    try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        textCache.set(filePath, data);
        return data;
    } catch (error) {
        console.error(`Error loading JSON file ${filePath}:`, error);
        return null;
    }
}

// Process commentary into a map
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

/**
 * Get text for a specific amud (daf + side)
 * @param {string} masechetName - English name of masechet (e.g., "Berachos")
 * @param {number} dafNumber - Daf number (e.g., 2)
 * @param {string} amudSide - 'a' or 'b'
 * @returns {object} - Object with gemara_segments, rashi_segments, tosfos_segments
 */
export function getAmudText(masechetName, dafNumber, amudSide) {
    const fileBaseName = MASECHET_FILE_MAP[masechetName];

    if (!fileBaseName) {
        console.error(`Unknown masechet: ${masechetName}`);
        return null;
    }

    // Load JSON files
    const gemaraPath = path.join(DATA_PATH, `${fileBaseName}.json`);
    const rashiPath = path.join(DATA_PATH, `${fileBaseName}-rashi.json`);
    const tosfosPath = path.join(DATA_PATH, `${fileBaseName}-tosafot.json`);

    const gemaraData = loadJsonFile(gemaraPath);
    if (!gemaraData) return null;

    const rashiData = loadJsonFile(rashiPath) || { text: {} };
    const tosfosData = loadJsonFile(tosfosPath) || { text: {} };

    // Calculate JSON page number from daf and side
    // JSON pages go 2,3,4,5,6,7... → Daf/Amud go 2a,2b,3a,3b,4a,4b...
    const offsetPage = (dafNumber - 2) * 2 + (amudSide === 'a' ? 0 : 1);
    const jsonPageNum = offsetPage + 2;

    // Get text for this page
    const pageContent = gemaraData.text?.[jsonPageNum.toString()];
    if (!pageContent) {
        console.error(`No text found for ${masechetName} ${dafNumber}${amudSide} (JSON page ${jsonPageNum})`);
        return null;
    }

    // Get all segments for this page
    const segments = Object.values(pageContent);
    const gemara_segments = JSON.stringify(segments);

    // Get commentary for this page
    const rashiPage = rashiData.text?.[jsonPageNum.toString()];
    const tosfosPage = tosfosData.text?.[jsonPageNum.toString()];

    const rashiMap = processCommentarySegments(rashiPage);
    const tosfosMap = processCommentarySegments(tosfosPage);

    return {
        gemara_segments,
        rashi_segments: JSON.stringify(rashiMap),
        tosfos_segments: JSON.stringify(tosfosMap)
    };
}

/**
 * Clear the cache (useful for testing)
 */
export function clearCache() {
    textCache.clear();
}

/**
 * Get cache statistics
 */
export function getCacheStats() {
    return {
        size: textCache.size,
        keys: Array.from(textCache.keys())
    };
}
