import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.resolve(__dirname, '../../data/talmud-json');

// In-memory LRU cache for loaded JSON files
const MAX_CACHE_SIZE = 10; // ~3 tractates (gemara+rashi+tosafot); keeps parsed JSON under Render free tier 512MB
const cache = new Map();

function loadJsonFile(filePath) {
    if (cache.has(filePath)) {
        // Move to end (most recently used)
        const data = cache.get(filePath);
        cache.delete(filePath);
        cache.set(filePath, data);
        return data;
    }

    try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        // Evict oldest entry if at capacity
        if (cache.size >= MAX_CACHE_SIZE) {
            const oldest = cache.keys().next().value;
            cache.delete(oldest);
        }
        cache.set(filePath, data);
        return data;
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

export function getAmudText(jsonFilename, dafNumber, amudSide) {
    const gemaraPath = path.join(DATA_PATH, `${jsonFilename}.json`);
    const rashiPath = path.join(DATA_PATH, `${jsonFilename}-rashi.json`);
    const tosfosPath = path.join(DATA_PATH, `${jsonFilename}-tosafot.json`);

    const gemaraData = loadJsonFile(gemaraPath);
    const rashiData = loadJsonFile(rashiPath);
    const tosfosData = loadJsonFile(tosfosPath);

    if (!gemaraData) {
        return null;
    }

    // Convert physical daf+side to Sefaria JSON key.
    // All tractates use physical daf model: daf 2a = key 2, daf 2b = key 3, daf 3a = key 4, etc.
    const sefariaKey = String((dafNumber - 2) * 2 + 2 + (amudSide === 'b' ? 1 : 0));

    const pageContent = gemaraData.text?.[sefariaKey];
    if (!pageContent) {
        return null;
    }

    // Each Sefaria key contains segments for ONE amud side
    const gemaraSegments = Object.values(pageContent);
    const gemaraText = gemaraSegments.join('\n');
    const rashiText = rashiData?.text?.[sefariaKey] ? processPageText(rashiData.text[sefariaKey]) : null;
    const tosfosText = tosfosData?.text?.[sefariaKey] ? processPageText(tosfosData.text[sefariaKey]) : null;

    // Build rashi_segments and tosfos_segments as objects keyed by segment index
    const rashiSegments = {};
    const tosfosSegments = {};

    if (rashiData?.text?.[sefariaKey]) {
        const rashiPage = rashiData.text[sefariaKey];
        for (const segmentIndex of Object.keys(rashiPage)) {
            const commentaries = rashiPage[segmentIndex];
            if (commentaries && typeof commentaries === 'object') {
                // Convert the commentary object to an array
                rashiSegments[segmentIndex] = Object.values(commentaries);
            }
        }
    }

    if (tosfosData?.text?.[sefariaKey]) {
        const tosfosPage = tosfosData.text[sefariaKey];
        for (const segmentIndex of Object.keys(tosfosPage)) {
            const commentaries = tosfosPage[segmentIndex];
            if (commentaries && typeof commentaries === 'object') {
                // Convert the commentary object to an array
                tosfosSegments[segmentIndex] = Object.values(commentaries);
            }
        }
    }

    return {
        gemara_text: gemaraText,
        gemara_segments: gemaraSegments,
        rashi_text: rashiText,
        tosfos_text: tosfosText,
        rashi_segments: rashiSegments,
        tosfos_segments: tosfosSegments
    };
}
