import { run } from '../src/config/database.js';
import bcrypt from 'bcryptjs';

const seedDatabase = async () => {
    try {
        console.log('Seeding database...');
        
        const adminPassword = await bcrypt.hash('admin123', 10);
        await run(
            'INSERT OR IGNORE INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ['admin', 'admin@shasbysix.com', adminPassword, 'admin']
        );
        
        const masechtot = [
            { name_english: 'Berachos', name_hebrew: 'ברכות', seder: 'Zeraim', total_amudim: 128 },
            { name_english: 'Shabbos', name_hebrew: 'שבת', seder: 'Moed', total_amudim: 314 },
            { name_english: 'Eruvin', name_hebrew: 'עירובין', seder: 'Moed', total_amudim: 210 },
            { name_english: 'Pesachim', name_hebrew: 'פסחים', seder: 'Moed', total_amudim: 242 },
            { name_english: 'Shekalim', name_hebrew: 'שקלים', seder: 'Moed', total_amudim: 44 },
            { name_english: 'Yoma', name_hebrew: 'יומא', seder: 'Moed', total_amudim: 176 },
            { name_english: 'Sukkah', name_hebrew: 'סוכה', seder: 'Moed', total_amudim: 112 },
            { name_english: 'Beitzah', name_hebrew: 'ביצה', seder: 'Moed', total_amudim: 80 },
            { name_english: 'Rosh Hashanah', name_hebrew: 'ראש השנה', seder: 'Moed', total_amudim: 70 },
            { name_english: 'Taanis', name_hebrew: 'תענית', seder: 'Moed', total_amudim: 62 },
            { name_english: 'Megillah', name_hebrew: 'מגילה', seder: 'Moed', total_amudim: 64 },
            { name_english: 'Moed Katan', name_hebrew: 'מועד קטן', seder: 'Moed', total_amudim: 58 },
            { name_english: 'Chagigah', name_hebrew: 'חגיגה', seder: 'Moed', total_amudim: 54 },
            { name_english: 'Yevamos', name_hebrew: 'יבמות', seder: 'Nashim', total_amudim: 244 },
            { name_english: 'Kesubos', name_hebrew: 'כתובות', seder: 'Nashim', total_amudim: 224 },
            { name_english: 'Nedarim', name_hebrew: 'נדרים', seder: 'Nashim', total_amudim: 182 },
            { name_english: 'Nazir', name_hebrew: 'נזיר', seder: 'Nashim', total_amudim: 132 },
            { name_english: 'Sotah', name_hebrew: 'סוטה', seder: 'Nashim', total_amudim: 98 },
            { name_english: 'Gittin', name_hebrew: 'גיטין', seder: 'Nashim', total_amudim: 180 },
            { name_english: 'Kiddushin', name_hebrew: 'קידושין', seder: 'Nashim', total_amudim: 164 },
            { name_english: 'Bava Kamma', name_hebrew: 'בבא קמא', seder: 'Nezikin', total_amudim: 238 },
            { name_english: 'Bava Metzia', name_hebrew: 'בבא מציעא', seder: 'Nezikin', total_amudim: 238 },
            { name_english: 'Bava Basra', name_hebrew: 'בבא בתרא', seder: 'Nezikin', total_amudim: 352 },
            { name_english: 'Sanhedrin', name_hebrew: 'סנהדרין', seder: 'Nezikin', total_amudim: 226 },
            { name_english: 'Makkos', name_hebrew: 'מכות', seder: 'Nezikin', total_amudim: 48 },
            { name_english: 'Shevuos', name_hebrew: 'שבועות', seder: 'Nezikin', total_amudim: 98 },
            { name_english: 'Avodah Zarah', name_hebrew: 'עבודה זרה', seder: 'Nezikin', total_amudim: 152 },
            { name_english: 'Horayos', name_hebrew: 'הוריות', seder: 'Nezikin', total_amudim: 28 },
            { name_english: 'Zevachim', name_hebrew: 'זבחים', seder: 'Kodshim', total_amudim: 240 },
            { name_english: 'Menachos', name_hebrew: 'מנחות', seder: 'Kodshim', total_amudim: 220 },
            { name_english: 'Chullin', name_hebrew: 'חולין', seder: 'Kodshim', total_amudim: 284 },
            { name_english: 'Bechoros', name_hebrew: 'בכורות', seder: 'Kodshim', total_amudim: 122 },
            { name_english: 'Arachin', name_hebrew: 'ערכין', seder: 'Kodshim', total_amudim: 68 },
            { name_english: 'Temurah', name_hebrew: 'תמורה', seder: 'Kodshim', total_amudim: 68 },
            { name_english: 'Keritos', name_hebrew: 'כריתות', seder: 'Kodshim', total_amudim: 56 },
            { name_english: 'Meilah', name_hebrew: 'מעילה', seder: 'Kodshim', total_amudim: 44 },
            { name_english: 'Tamid', name_hebrew: 'תמיד', seder: 'Kodshim', total_amudim: 20 },
            { name_english: 'Niddah', name_hebrew: 'נדה', seder: 'Taharos', total_amudim: 146 }
        ];
        
        for (const masechet of masechtot) {
            await run(
                `INSERT OR IGNORE INTO masechtot (name_english, name_hebrew, seder, total_amudim) 
                VALUES (?, ?, ?, ?)`,
                [masechet.name_english, masechet.name_hebrew, masechet.seder, masechet.total_amudim]
            );
        }
        
        console.log('Database seeded successfully');
        console.log('Admin user created with username: admin, password: admin123');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();