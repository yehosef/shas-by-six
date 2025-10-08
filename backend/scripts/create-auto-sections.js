import { query, run, get } from '../src/config/database.js';
import { getAmudText } from '../src/services/textService.js';

/**
 * Automatically create 6 sections for each amud in Berachos (first 10 pages)
 * Intelligently divides text based on natural segments
 */

const PAGES_WITH_ISSUES = [];

// Helper to extract first few words from Hebrew text
function extractTitle(text, maxLength = 20) {
    // Remove HTML tags
    const clean = text.replace(/<[^>]*>/g, '');
    // Take first few words
    const words = clean.trim().split(/\s+/);
    const title = words.slice(0, 3).join(' ');
    return title.length > maxLength ? title.substring(0, maxLength) + '...' : title;
}

// Helper to identify segment type
function identifySegmentType(text) {
    if (text.includes('<big><strong>')) return 'MISHNA';
    if (text.includes('גְּמָ׳') || text.includes("גְּמָ'")) return 'GEMARA_START';
    if (text.match(/^[א-ת]{2,}/)) return 'CONTENT';
    return 'CONTENT';
}

// Divide segments into 6 groups
function divideIntoSix(segments) {
    const total = segments.length;

    if (total < 6) {
        PAGES_WITH_ISSUES.push({
            reason: 'Too few segments',
            count: total
        });
        // Pad with empty sections if needed
        const divisions = segments.map((seg, i) => [seg]);
        while (divisions.length < 6) {
            divisions.push([]);
        }
        return divisions;
    }

    if (total === 6) {
        return segments.map(seg => [seg]);
    }

    // For more than 6 segments, distribute evenly
    const divisions = Array.from({ length: 6 }, () => []);
    const baseSize = Math.floor(total / 6);
    const remainder = total % 6;

    let segIndex = 0;
    for (let i = 0; i < 6; i++) {
        const sectionSize = baseSize + (i < remainder ? 1 : 0);
        for (let j = 0; j < sectionSize; j++) {
            if (segIndex < total) {
                divisions[i].push(segments[segIndex]);
                segIndex++;
            }
        }
    }

    return divisions;
}

// Create section description
function createDescription(sectionTexts, sectionNum, totalSections = 6) {
    const types = sectionTexts.map(identifySegmentType);
    const hasmishna = types.includes('MISHNA');
    const hasGemara = types.includes('GEMARA_START');

    if (sectionNum === 1) {
        if (hasmishna) return 'תחילת המשנה - Opening Mishna';
        return 'תחילת העמוד - Beginning of the page';
    }
    if (sectionNum === totalSections) {
        return 'סיום העמוד - End of the page';
    }
    if (hasGemara) {
        return 'תחילת הגמרא - Beginning of Gemara discussion';
    }

    return `חלק ${sectionNum} - Section ${sectionNum}`;
}

async function createSectionsForAmud(amudId, dafNumber, side, masechetName) {
    const amud = await get(
        'SELECT id FROM amudim WHERE id = ?',
        [amudId]
    );

    if (!amud) {
        console.log(`  ⚠️  Amud not found: ${dafNumber}${side}`);
        return;
    }

    // Get text from JSON files
    const textData = getAmudText(masechetName, dafNumber, side);

    if (!textData || !textData.gemara_segments) {
        console.log(`  ⚠️  No segments for ${dafNumber}${side}`);
        return;
    }

    const segments = JSON.parse(textData.gemara_segments);
    console.log(`  📄 ${dafNumber}${side}: ${segments.length} segments`);

    if (segments.length < 6) {
        PAGES_WITH_ISSUES.push({
            page: `${dafNumber}${side}`,
            segments: segments.length,
            reason: 'Fewer than 6 segments'
        });
    }

    const divisions = divideIntoSix(segments);

    // Create sections in database
    let segmentIndex = 0;
    for (let i = 0; i < 6; i++) {
        const sectionTexts = divisions[i];
        const sectionNumber = i + 1;

        if (sectionTexts.length === 0) {
            console.log(`  ⚠️  Section ${sectionNumber} is empty!`);
            continue;
        }

        const title = extractTitle(sectionTexts[0]);
        const description = createDescription(sectionTexts, sectionNumber);

        // Get start and end text markers
        const startText = extractTitle(sectionTexts[0], 30);
        const endText = extractTitle(sectionTexts[sectionTexts.length - 1], 30);

        // Calculate segment indices
        const startSegment = segmentIndex;
        const endSegment = segmentIndex + sectionTexts.length - 1;
        segmentIndex = endSegment + 1;

        await run(
            `INSERT INTO sections
            (amud_id, section_number, name, description, start_text, end_text, start_segment, end_segment, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
            [amudId, sectionNumber, title, description, startText, endText, startSegment, endSegment]
        );

        console.log(`    ✓ Section ${sectionNumber}: ${title} (segments ${startSegment}-${endSegment})`);
    }
}

async function main() {
    console.log('Creating automatic sections for Berachos (first 10 pages)...\n');

    // Get first 10 amudim (pages 2a through 6b)
    const amudim = await query(
        `SELECT a.id, a.daf_number, a.amud_side, m.name_english
         FROM amudim a
         JOIN masechtot m ON a.masechet_id = m.id
         WHERE m.name_english = 'Berachos'
         AND a.daf_number BETWEEN 2 AND 6
         ORDER BY a.daf_number, a.amud_side`
    );

    console.log(`Found ${amudim.length} amudim to process\n`);

    for (const amud of amudim) {
        await createSectionsForAmud(amud.id, amud.daf_number, amud.amud_side, amud.name_english);
    }

    console.log('\n📊 Summary:');
    console.log(`Total pages processed: ${amudim.length}`);

    if (PAGES_WITH_ISSUES.length > 0) {
        console.log('\n⚠️  Pages with potential issues:');
        PAGES_WITH_ISSUES.forEach(issue => {
            console.log(`  - ${issue.page}: ${issue.segments} segments (${issue.reason})`);
        });
    } else {
        console.log('\n✅ All pages had 6 or more segments!');
    }

    process.exit(0);
}

main().catch(error => {
    console.error('Error:', error);
    process.exit(1);
});
