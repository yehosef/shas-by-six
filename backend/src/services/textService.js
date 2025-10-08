import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.resolve(__dirname, '../../data/talmud-json');

// In-memory cache for loaded JSON files
const cache = new Map();

function loadJsonFile(filePath) {
    if (cache.has(filePath)) {
        return cache.get(filePath);
    }

    try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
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

    const pageContent = gemaraData.text?.[dafNumber];
    if (!pageContent) {
        return null;
    }

    const segments = Object.values(pageContent);
    const midpoint = Math.floor(segments.length / 2);

    let gemaraSegments, gemaraText, rashiText, tosfosText;

    if (amudSide === 'a') {
        gemaraSegments = segments.slice(0, midpoint);
        gemaraText = gemaraSegments.join('\n');
        rashiText = rashiData?.text?.[dafNumber] ? processPageText(rashiData.text[dafNumber]) : null;
        tosfosText = tosfosData?.text?.[dafNumber] ? processPageText(tosfosData.text[dafNumber]) : null;
    } else {
        gemaraSegments = segments.slice(midpoint);
        gemaraText = gemaraSegments.join('\n');
        rashiText = rashiData?.text?.[dafNumber] ? processPageText(rashiData.text[dafNumber]) : null;
        tosfosText = tosfosData?.text?.[dafNumber] ? processPageText(tosfosData.text[dafNumber]) : null;
    }

    return {
        gemara_text: gemaraText,
        gemara_segments: gemaraSegments,
        rashi_text: rashiText,
        tosfos_text: tosfosText
    };
}
