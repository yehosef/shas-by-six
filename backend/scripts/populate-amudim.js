import { query, run, get } from '../src/config/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.resolve(__dirname, '../data/talmud-json');

// Mapping of file names to database names (same as import script)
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

async function populateAmudim(fileBaseName, masechetName) {
    console.log(`\nPopulating amudim for ${masechetName}...`);

    const masechet = await get(
        'SELECT id FROM masechtot WHERE name_english = ?',
        [masechetName]
    );

    if (!masechet) {
        console.log(`  ⚠️  Masechet ${masechetName} not found in database`);
        return;
    }

    const gemaraPath = path.join(DATA_PATH, `${fileBaseName}.json`);

    if (!fs.existsSync(gemaraPath)) {
        console.log(`  ⚠️  No Gemara data found for ${masechetName}`);
        return;
    }

    const gemaraData = JSON.parse(fs.readFileSync(gemaraPath, 'utf8'));
    const sefariaKeys = Object.keys(gemaraData.text || {}).map(Number).sort((a, b) => a - b);
    let amudCount = 0;

    // Each Sefaria key represents ONE amud side.
    // Convert to physical daf model: key 2 = daf 2a, key 3 = daf 2b, key 4 = daf 3a, etc.
    // Formula: daf = Math.floor((key - 2) / 2) + 2, side = (key % 2 === 0) ? 'a' : 'b'
    for (const sefariaKey of sefariaKeys) {
        const dafNumber = Math.floor((sefariaKey - 2) / 2) + 2;
        const amudSide = (sefariaKey % 2 === 0) ? 'a' : 'b';

        await run(
            `INSERT OR REPLACE INTO amudim
            (masechet_id, daf_number, amud_side, updated_at)
            VALUES (?, ?, ?, CURRENT_TIMESTAMP)`,
            [masechet.id, dafNumber, amudSide]
        );
        amudCount++;
    }

    console.log(`  ✅ Created ${amudCount} amudim for ${masechetName} (${sefariaKeys.length} Sefaria keys)`);
    return amudCount;
}

async function main() {
    console.log('Populating amudim metadata from JSON files...\n');

    let totalAmudim = 0;

    for (const [fileBaseName, masechetName] of Object.entries(MASECHET_MAP)) {
        const count = await populateAmudim(fileBaseName, masechetName);
        if (count) {
            totalAmudim += count;
        }
    }

    console.log(`\n✅ Population complete! Total amudim created: ${totalAmudim}`);
    process.exit(0);
}

main().catch(error => {
    console.error('Population failed:', error);
    process.exit(1);
});
