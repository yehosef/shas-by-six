import express from 'express';
import { query, get, run } from '../config/database.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require admin role
router.use(authenticate, authorize('admin'));

// GET /api/admin/users - list all users
router.get('/users', async (req, res, next) => {
    try {
        const users = await query(`
            SELECT id, username, email, role, created_at
            FROM users
            ORDER BY created_at DESC
        `);
        res.json(users);
    } catch (error) {
        next(error);
    }
});

// PUT /api/admin/users/:id/role - change user role
router.put('/users/:id/role', async (req, res, next) => {
    try {
        const { role } = req.body;

        if (!['viewer', 'editor', 'admin'].includes(role)) {
            const error = new Error('Invalid role. Must be viewer, editor, or admin');
            error.type = 'validation';
            throw error;
        }

        // Prevent self-demotion
        if (parseInt(req.params.id) === req.user.id && role !== 'admin') {
            const error = new Error('Cannot change your own role');
            error.type = 'validation';
            throw error;
        }

        const user = await get('SELECT id FROM users WHERE id = ?', [req.params.id]);
        if (!user) {
            const error = new Error('User not found');
            error.type = 'notfound';
            throw error;
        }

        await run(
            'UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [role, req.params.id]
        );

        res.json({ message: 'Role updated', userId: req.params.id, role });
    } catch (error) {
        next(error);
    }
});

// GET /api/admin/stats - aggregate stats
router.get('/stats', async (req, res, next) => {
    try {
        const userCount = await get('SELECT COUNT(*) as count FROM users');
        const masechetCount = await get('SELECT COUNT(*) as count FROM masechtot');
        const amudCount = await get('SELECT COUNT(*) as count FROM amudim');
        const sectionCount = await get('SELECT COUNT(*) as count FROM sections');
        const progressCount = await get('SELECT COUNT(*) as count FROM user_progress WHERE completed = 1');

        const sectionsByMasechet = await query(`
            SELECT m.name_english, m.name_hebrew, COUNT(s.id) as section_count,
                   COUNT(DISTINCT a.id) as amudim_with_sections,
                   m.total_amudim
            FROM masechtot m
            LEFT JOIN amudim a ON m.id = a.masechet_id
            LEFT JOIN sections s ON a.id = s.amud_id
            GROUP BY m.id
            HAVING section_count > 0
            ORDER BY section_count DESC
        `);

        res.json({
            users: userCount.count,
            masechtot: masechetCount.count,
            amudim: amudCount.count,
            sections: sectionCount.count,
            completedProgress: progressCount.count,
            sectionsByMasechet
        });
    } catch (error) {
        next(error);
    }
});

export default router;
