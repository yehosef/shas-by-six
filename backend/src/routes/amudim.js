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

        // Validate daf and side params
        if (!/^\d+$/.test(daf)) {
            const error = new Error('Invalid daf number');
            error.type = 'validation';
            throw error;
        }
        if (side !== 'a' && side !== 'b') {
            const error = new Error('Side must be "a" or "b"');
            error.type = 'validation';
            throw error;
        }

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
            SELECT a.*, m.name_english, m.name_hebrew, m.json_filename
            FROM amudim a
            JOIN masechtot m ON a.masechet_id = m.id
            WHERE a.masechet_id = ? AND a.daf_number = ? AND a.amud_side = ?
        `, [masechet.id, daf, side]);

        if (!amud) {
            const error = new Error('Amud not found');
            error.type = 'notfound';
            throw error;
        }

        // Load text from JSON files
        const textData = getAmudText(amud.json_filename, amud.daf_number, amud.amud_side);
        if (textData) {
            amud.gemara_text = textData.gemara_text;
            amud.gemara_segments = textData.gemara_segments;
            amud.rashi_text = textData.rashi_text;
            amud.tosfos_text = textData.tosfos_text;
            amud.rashi_segments = textData.rashi_segments;
            amud.tosfos_segments = textData.tosfos_segments;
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