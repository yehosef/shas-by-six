import express from 'express';
import { query, get, run } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res, next) => {
    try {
        const progress = await query(`
            SELECT 
                m.id as masechet_id,
                m.name_english,
                m.name_hebrew,
                COUNT(DISTINCT s.id) as total_sections,
                COUNT(DISTINCT up.section_id) as completed_sections
            FROM masechtot m
            LEFT JOIN amudim a ON m.id = a.masechet_id
            LEFT JOIN sections s ON a.id = s.amud_id
            LEFT JOIN user_progress up ON s.id = up.section_id 
                AND up.user_id = ? AND up.completed = 1
            GROUP BY m.id
            ORDER BY m.id
        `, [req.user.id]);
        
        const result = progress.map(p => ({
            ...p,
            percentage: p.total_sections > 0 
                ? Math.round((p.completed_sections / p.total_sections) * 100)
                : 0
        }));
        
        res.json(result);
    } catch (error) {
        next(error);
    }
});

router.get('/masechet/:masechetId', authenticate, async (req, res, next) => {
    try {
        const progress = await query(`
            SELECT 
                a.id as amud_id,
                a.daf_number,
                a.amud_side,
                a.short_name,
                s.id as section_id,
                s.section_number,
                s.name as section_name,
                up.completed,
                up.completed_at
            FROM amudim a
            LEFT JOIN sections s ON a.id = s.amud_id
            LEFT JOIN user_progress up ON s.id = up.section_id AND up.user_id = ?
            WHERE a.masechet_id = ?
            ORDER BY a.daf_number, a.amud_side, s.section_number
        `, [req.user.id, req.params.masechetId]);
        
        res.json(progress);
    } catch (error) {
        next(error);
    }
});

router.post('/section/:sectionId/toggle', authenticate, async (req, res, next) => {
    try {
        const existing = await get(
            'SELECT * FROM user_progress WHERE user_id = ? AND section_id = ?',
            [req.user.id, req.params.sectionId]
        );
        
        if (existing) {
            const newCompleted = !existing.completed;
            await run(
                `UPDATE user_progress 
                SET completed = ?, 
                    completed_at = CASE WHEN ? = 1 THEN CURRENT_TIMESTAMP ELSE NULL END,
                    updated_at = CURRENT_TIMESTAMP
                WHERE user_id = ? AND section_id = ?`,
                [newCompleted, newCompleted, req.user.id, req.params.sectionId]
            );
            
            res.json({ completed: newCompleted });
        } else {
            await run(
                `INSERT INTO user_progress (user_id, section_id, completed, completed_at)
                VALUES (?, ?, 1, CURRENT_TIMESTAMP)`,
                [req.user.id, req.params.sectionId]
            );
            
            res.json({ completed: true });
        }
    } catch (error) {
        next(error);
    }
});

router.post('/section/:sectionId/complete', authenticate, async (req, res, next) => {
    try {
        await run(
            `INSERT OR REPLACE INTO user_progress 
            (user_id, section_id, completed, completed_at, updated_at)
            VALUES (?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
            [req.user.id, req.params.sectionId]
        );
        
        res.json({ message: 'Section marked as completed' });
    } catch (error) {
        next(error);
    }
});

router.delete('/section/:sectionId', authenticate, async (req, res, next) => {
    try {
        await run(
            'DELETE FROM user_progress WHERE user_id = ? AND section_id = ?',
            [req.user.id, req.params.sectionId]
        );
        
        res.json({ message: 'Progress removed' });
    } catch (error) {
        next(error);
    }
});

export default router;