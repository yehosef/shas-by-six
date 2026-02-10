import express from 'express';
import { body, validationResult } from 'express-validator';
import { query, get, run } from '../config/database.js';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/amud/:amudId', optionalAuth, async (req, res, next) => {
    try {
        const sections = await query(`
            SELECT s.*, u.username as created_by_name
            FROM sections s
            LEFT JOIN users u ON s.created_by = u.id
            WHERE s.amud_id = ?
            ORDER BY s.section_number
        `, [req.params.amudId]);

        // Add completed status - single JOIN query instead of N+1
        if (req.user) {
            const sectionIds = sections.map(s => s.id);
            const progressRows = sectionIds.length > 0
                ? await query(
                    `SELECT section_id, completed FROM user_progress
                     WHERE user_id = ? AND section_id IN (${sectionIds.map(() => '?').join(',')})`,
                    [req.user.id, ...sectionIds]
                )
                : [];
            const progressMap = new Map(progressRows.map(p => [p.section_id, p.completed]));
            res.json(sections.map(section => ({
                ...section,
                completed: progressMap.get(section.id) || false
            })));
        } else {
            res.json(sections.map(section => ({ ...section, completed: false })));
        }
    } catch (error) {
        next(error);
    }
});

router.post('/', [
    authenticate,
    authorize('editor', 'admin'),
    body('amudId').isInt(),
    body('sectionNumber').isInt({ min: 1, max: 6 }),
    body('name').notEmpty().trim(),
    body('description').optional().trim()
], async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const error = new Error('Validation failed');
            error.type = 'validation';
            error.errors = errors.array();
            throw error;
        }
        
        const { amudId, sectionNumber, name, description, startText, endText, includesPreviousAmud, includesNextAmud } = req.body;

        const existing = await get(
            'SELECT id FROM sections WHERE amud_id = ? AND section_number = ?',
            [amudId, sectionNumber]
        );

        if (existing) {
            const error = new Error('Section already exists for this amud and number');
            error.type = 'validation';
            throw error;
        }

        const result = await run(
            `INSERT INTO sections
            (amud_id, section_number, name, description, start_text, end_text,
             includes_previous_amud, includes_next_amud, created_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [amudId, sectionNumber, name, description, startText, endText,
             includesPreviousAmud || 0, includesNextAmud || 0, req.user.id]
        );
        
        res.status(201).json({
            id: result.id,
            message: 'Section created successfully'
        });
    } catch (error) {
        next(error);
    }
});

router.put('/:id', [
    authenticate,
    authorize('editor', 'admin'),
    body('name').optional().trim(),
    body('description').optional().trim()
], async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const error = new Error('Validation failed');
            error.type = 'validation';
            error.errors = errors.array();
            throw error;
        }
        
        const section = await get('SELECT * FROM sections WHERE id = ?', [req.params.id]);
        
        if (!section) {
            const error = new Error('Section not found');
            error.type = 'notfound';
            throw error;
        }
        
        const { name, description, startText, endText, includesPreviousAmud, includesNextAmud } = req.body;

        await run(
            `UPDATE sections
            SET name = COALESCE(?, name),
                description = COALESCE(?, description),
                start_text = COALESCE(?, start_text),
                end_text = COALESCE(?, end_text),
                includes_previous_amud = COALESCE(?, includes_previous_amud),
                includes_next_amud = COALESCE(?, includes_next_amud),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?`,
            [name, description, startText, endText, includesPreviousAmud, includesNextAmud, req.params.id]
        );
        
        res.json({ message: 'Section updated successfully' });
    } catch (error) {
        next(error);
    }
});

router.delete('/:id', authenticate, authorize('editor', 'admin'), async (req, res, next) => {
    try {
        const section = await get('SELECT * FROM sections WHERE id = ?', [req.params.id]);
        
        if (!section) {
            const error = new Error('Section not found');
            error.type = 'notfound';
            throw error;
        }
        
        await run('DELETE FROM user_progress WHERE section_id = ?', [req.params.id]);
        await run('DELETE FROM sections WHERE id = ?', [req.params.id]);
        
        res.json({ message: 'Section deleted successfully' });
    } catch (error) {
        next(error);
    }
});

export default router;