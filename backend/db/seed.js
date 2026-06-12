import { run } from '../src/config/database.js';
import bcrypt from 'bcryptjs';

const seedDatabase = async () => {
    try {
        console.log('Seeding database...');
        
        // admin123 is for local development only — production must set ADMIN_PASSWORD
        const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
        await run(
            'INSERT OR IGNORE INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ['admin', 'admin@shasbysix.com', adminPassword, 'admin']
        );
        
        // total_amudim counts actual amud rows (physical daf model: starts at 2a,
        // last daf may end on side a). Shekalim has no Bavli JSON data yet, hence 0.
        const masechtot = [
            { name_english: 'Berachos', name_hebrew: 'ברכות', json_filename: 'berakhot', seder: 'Zeraim', total_amudim: 125 },
            { name_english: 'Shabbos', name_hebrew: 'שבת', json_filename: 'shabbat', seder: 'Moed', total_amudim: 312 },
            { name_english: 'Eruvin', name_hebrew: 'עירובין', json_filename: 'eruvin', seder: 'Moed', total_amudim: 207 },
            { name_english: 'Pesachim', name_hebrew: 'פסחים', json_filename: 'pesachim', seder: 'Moed', total_amudim: 240 },
            { name_english: 'Shekalim', name_hebrew: 'שקלים', json_filename: 'shekalim', seder: 'Moed', total_amudim: 0 },
            { name_english: 'Yoma', name_hebrew: 'יומא', json_filename: 'yoma', seder: 'Moed', total_amudim: 173 },
            { name_english: 'Sukkah', name_hebrew: 'סוכה', json_filename: 'sukkah', seder: 'Moed', total_amudim: 110 },
            { name_english: 'Beitzah', name_hebrew: 'ביצה', json_filename: 'beitzah', seder: 'Moed', total_amudim: 78 },
            { name_english: 'Rosh Hashanah', name_hebrew: 'ראש השנה', json_filename: 'rosh_hashanah', seder: 'Moed', total_amudim: 67 },
            { name_english: 'Taanis', name_hebrew: 'תענית', json_filename: 'taanit', seder: 'Moed', total_amudim: 59 },
            { name_english: 'Megillah', name_hebrew: 'מגילה', json_filename: 'megillah', seder: 'Moed', total_amudim: 61 },
            { name_english: 'Moed Katan', name_hebrew: 'מועד קטן', json_filename: 'moed_katan', seder: 'Moed', total_amudim: 55 },
            { name_english: 'Chagigah', name_hebrew: 'חגיגה', json_filename: 'chagigah', seder: 'Moed', total_amudim: 51 },
            { name_english: 'Yevamos', name_hebrew: 'יבמות', json_filename: 'yevamot', seder: 'Nashim', total_amudim: 242 },
            { name_english: 'Kesubos', name_hebrew: 'כתובות', json_filename: 'ketubot', seder: 'Nashim', total_amudim: 222 },
            { name_english: 'Nedarim', name_hebrew: 'נדרים', json_filename: 'nedarim', seder: 'Nashim', total_amudim: 180 },
            { name_english: 'Nazir', name_hebrew: 'נזיר', json_filename: 'nazir', seder: 'Nashim', total_amudim: 129 },
            { name_english: 'Sotah', name_hebrew: 'סוטה', json_filename: 'sotah', seder: 'Nashim', total_amudim: 96 },
            { name_english: 'Gittin', name_hebrew: 'גיטין', json_filename: 'gittin', seder: 'Nashim', total_amudim: 178 },
            { name_english: 'Kiddushin', name_hebrew: 'קידושין', json_filename: 'kiddushin', seder: 'Nashim', total_amudim: 162 },
            { name_english: 'Bava Kamma', name_hebrew: 'בבא קמא', json_filename: 'bava_kamma', seder: 'Nezikin', total_amudim: 236 },
            { name_english: 'Bava Metzia', name_hebrew: 'בבא מציעא', json_filename: 'bava_metzia', seder: 'Nezikin', total_amudim: 235 },
            { name_english: 'Bava Basra', name_hebrew: 'בבא בתרא', json_filename: 'bava_batra', seder: 'Nezikin', total_amudim: 350 },
            { name_english: 'Sanhedrin', name_hebrew: 'סנהדרין', json_filename: 'sanhedrin', seder: 'Nezikin', total_amudim: 224 },
            { name_english: 'Makkos', name_hebrew: 'מכות', json_filename: 'makkot', seder: 'Nezikin', total_amudim: 46 },
            { name_english: 'Shevuos', name_hebrew: 'שבועות', json_filename: 'shevuot', seder: 'Nezikin', total_amudim: 96 },
            { name_english: 'Avodah Zarah', name_hebrew: 'עבודה זרה', json_filename: 'avodah_zarah', seder: 'Nezikin', total_amudim: 150 },
            { name_english: 'Horayos', name_hebrew: 'הוריות', json_filename: 'horayot', seder: 'Nezikin', total_amudim: 25 },
            { name_english: 'Zevachim', name_hebrew: 'זבחים', json_filename: 'zevachim', seder: 'Kodshim', total_amudim: 238 },
            { name_english: 'Menachos', name_hebrew: 'מנחות', json_filename: 'menachot', seder: 'Kodshim', total_amudim: 217 },
            { name_english: 'Chullin', name_hebrew: 'חולין', json_filename: 'chullin', seder: 'Kodshim', total_amudim: 281 },
            { name_english: 'Bechoros', name_hebrew: 'בכורות', json_filename: 'bekhorot', seder: 'Kodshim', total_amudim: 119 },
            { name_english: 'Arachin', name_hebrew: 'ערכין', json_filename: 'arakhin', seder: 'Kodshim', total_amudim: 65 },
            { name_english: 'Temurah', name_hebrew: 'תמורה', json_filename: 'temurah', seder: 'Kodshim', total_amudim: 65 },
            { name_english: 'Keritos', name_hebrew: 'כריתות', json_filename: 'keritot', seder: 'Kodshim', total_amudim: 54 },
            { name_english: 'Meilah', name_hebrew: 'מעילה', json_filename: 'meilah', seder: 'Kodshim', total_amudim: 41 },
            { name_english: 'Tamid', name_hebrew: 'תמיד', json_filename: 'tamid', seder: 'Kodshim', total_amudim: 17 },
            { name_english: 'Niddah', name_hebrew: 'נדה', json_filename: 'niddah', seder: 'Taharos', total_amudim: 143 }
        ];

        for (const masechet of masechtot) {
            await run(
                `INSERT OR IGNORE INTO masechtot (name_english, name_hebrew, json_filename, seder, total_amudim)
                VALUES (?, ?, ?, ?, ?)`,
                [masechet.name_english, masechet.name_hebrew, masechet.json_filename, masechet.seder, masechet.total_amudim]
            );
        }
        
        console.log('Database seeded successfully');
        console.log(`Admin user created with username: admin, password: ${process.env.ADMIN_PASSWORD ? '(from ADMIN_PASSWORD env)' : 'admin123'}`);
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();