import express from 'express';
import { query, get } from '../config/database.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res, next) => {
    try {
        const masechtot = await query(`
            SELECT 
                m.*,
                COUNT(DISTINCT a.id) as total_amudim_count,
                COUNT(DISTINCT s.id) as total_sections,
                CASE 
                    WHEN ? IS NOT NULL THEN COUNT(DISTINCT up.section_id)
                    ELSE 0
                END as completed_sections
            FROM masechtot m
            LEFT JOIN amudim a ON m.id = a.masechet_id
            LEFT JOIN sections s ON a.id = s.amud_id
            LEFT JOIN user_progress up ON s.id = up.section_id 
                AND up.user_id = ? AND up.completed = 1
            GROUP BY m.id
            ORDER BY m.id
        `, [req.user?.id, req.user?.id]);
        
        const result = masechtot.map(m => ({
            ...m,
            progress_percentage: m.total_sections > 0 
                ? Math.round((m.completed_sections / m.total_sections) * 100)
                : 0
        }));
        
        res.json(result);
    } catch (error) {
        next(error);
    }
});

router.get('/:identifier', optionalAuth, async (req, res, next) => {
    try {
        const { identifier } = req.params;
        const isNumeric = /^\d+$/.test(identifier);
        // Convert underscores to spaces for name-based lookups
        const lookupValue = isNumeric ? identifier : identifier.replace(/_/g, ' ');

        const masechet = await get(`
            SELECT
                m.*,
                COUNT(DISTINCT a.id) as total_amudim_count
            FROM masechtot m
            LEFT JOIN amudim a ON m.id = a.masechet_id
            WHERE ${isNumeric ? 'm.id = ?' : 'LOWER(m.name_english) = LOWER(?)'}
            GROUP BY m.id
        `, [lookupValue]);

        if (!masechet) {
            const error = new Error('Masechet not found');
            error.type = 'notfound';
            throw error;
        }

        const amudim = await query(`
            SELECT
                a.*,
                COUNT(DISTINCT s.id) as section_count,
                CASE
                    WHEN ? IS NOT NULL THEN COUNT(DISTINCT up.section_id)
                    ELSE 0
                END as completed_sections
            FROM amudim a
            LEFT JOIN sections s ON a.id = s.amud_id
            LEFT JOIN user_progress up ON s.id = up.section_id
                AND up.user_id = ? AND up.completed = 1
            WHERE a.masechet_id = ?
            GROUP BY a.id
            ORDER BY a.daf_number, a.amud_side
        `, [req.user?.id, req.user?.id, masechet.id]);

        // Fetch sections for all amudim
        const sections = await query(`
            SELECT s.*
            FROM sections s
            INNER JOIN amudim a ON s.amud_id = a.id
            WHERE a.masechet_id = ?
            ORDER BY s.amud_id, s.section_number
        `, [masechet.id]);

        // Group sections by amud_id
        const sectionsByAmud = {};
        sections.forEach(section => {
            if (!sectionsByAmud[section.amud_id]) {
                sectionsByAmud[section.amud_id] = [];
            }
            sectionsByAmud[section.amud_id].push(section);
        });

        // Add sections to each amud
        const amudimWithSections = amudim.map(amud => ({
            ...amud,
            sections: sectionsByAmud[amud.id] || []
        }));

        res.json({
            ...masechet,
            amudim: amudimWithSections
        });
    } catch (error) {
        next(error);
    }
});

export default router;