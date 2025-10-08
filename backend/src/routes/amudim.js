import express from 'express';
import { query, get, run } from '../config/database.js';
import { optionalAuth, authenticate, authorize } from '../middleware/auth.js';
import { getAmudText } from '../services/textService.js';

const router = express.Router();

router.get('/masechet/:masechetIdentifier', optionalAuth, async (req, res, next) => {
    try {
        const { masechetIdentifier } = req.params;
        const isNumeric = /^\d+$/.test(masechetIdentifier);
        // Convert underscores to spaces for name-based lookups
        const lookupValue = isNumeric ? masechetIdentifier : masechetIdentifier.replace(/_/g, ' ');

        // First, get the masechet ID
        const masechet = await get(`
            SELECT id FROM masechtot
            WHERE ${isNumeric ? 'id = ?' : 'LOWER(name_english) = LOWER(?)'}
        `, [lookupValue]);

        if (!masechet) {
            const error = new Error('Masechet not found');
            error.type = 'notfound';
            throw error;
        }

        const amudim = await query(`
            SELECT
                a.*,
                COUNT(DISTINCT s.id) as section_count
            FROM amudim a
            LEFT JOIN sections s ON a.id = s.amud_id
            WHERE a.masechet_id = ?
            GROUP BY a.id
            ORDER BY a.daf_number, a.amud_side
        `, [masechet.id]);

        res.json(amudim);
    } catch (error) {
        next(error);
    }
});

router.get('/:masechetIdentifier/:daf/:side', optionalAuth, async (req, res, next) => {
    try {
        const { masechetIdentifier, daf, side } = req.params;
        const isNumeric = /^\d+$/.test(masechetIdentifier);
        // Convert underscores to spaces for name-based lookups
        const lookupValue = isNumeric ? masechetIdentifier : masechetIdentifier.replace(/_/g, ' ');

        // First, get the masechet ID
        const masechet = await get(`
            SELECT id FROM masechtot
            WHERE ${isNumeric ? 'id = ?' : 'LOWER(name_english) = LOWER(?)'}
        `, [lookupValue]);

        if (!masechet) {
            const error = new Error('Masechet not found');
            error.type = 'notfound';
            throw error;
        }

        const amud = await get(`
            SELECT a.*, m.name_english, m.name_hebrew
            FROM amudim a
            JOIN masechtot m ON a.masechet_id = m.id
            WHERE a.masechet_id = ? AND a.daf_number = ? AND a.amud_side = ?
        `, [masechet.id, daf, side]);

        if (!amud) {
            const error = new Error('Amud not found');
            error.type = 'notfound';
            throw error;
        }

        const sections = await query(`
            SELECT s.*, u.username as created_by_name
            FROM sections s
            LEFT JOIN users u ON s.created_by = u.id
            WHERE s.amud_id = ?
            ORDER BY s.section_number
        `, [amud.id]);

        let userProgress = null;
        if (req.user) {
            userProgress = await query(`
                SELECT section_id, completed
                FROM user_progress
                WHERE user_id = ? AND section_id IN (
                    SELECT id FROM sections WHERE amud_id = ?
                )
            `, [req.user.id, amud.id]);
        }

        // Get text from JSON files
        const textData = getAmudText(amud.name_english, amud.daf_number, amud.amud_side);

        if (textData) {
            // Parse JSON segments
            try {
                amud.gemara_segments = JSON.parse(textData.gemara_segments);
            } catch (e) {
                console.error('Failed to parse gemara_segments:', e);
            }
            try {
                amud.rashi_segments = JSON.parse(textData.rashi_segments);
            } catch (e) {
                console.error('Failed to parse rashi_segments:', e);
            }
            try {
                amud.tosfos_segments = JSON.parse(textData.tosfos_segments);
            } catch (e) {
                console.error('Failed to parse tosfos_segments:', e);
            }
        }

        res.json({
            ...amud,
            sections,
            userProgress
        });
    } catch (error) {
        next(error);
    }
});

router.put('/:id/name', authenticate, authorize('editor', 'admin'), async (req, res, next) => {
    try {
        const { shortName } = req.body;
        
        await run(
            'UPDATE amudim SET short_name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [shortName, req.params.id]
        );
        
        res.json({ message: 'Short name updated successfully' });
    } catch (error) {
        next(error);
    }
});

export default router;