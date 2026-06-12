import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { body, validationResult } from 'express-validator';
import { get, run } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

const generateToken = (userId) => {
    // jti keeps tokens unique even for same-user logins within the same second
    // (iat has whole-second resolution; sessions.token has a UNIQUE constraint)
    return jwt.sign({ userId, jti: randomUUID() }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

router.post('/register', [
    body('username').isLength({ min: 3 }).trim(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 })
], async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const error = new Error('Validation failed');
            error.type = 'validation';
            error.errors = errors.array();
            throw error;
        }
        
        const { username, email, password } = req.body;
        
        const existingUser = await get(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, email]
        );
        
        if (existingUser) {
            const error = new Error('Username or email already exists');
            error.type = 'validation';
            throw error;
        }
        
        const passwordHash = await bcrypt.hash(password, 10);
        
        const result = await run(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [username, email, passwordHash, 'viewer']
        );
        
        const token = generateToken(result.id);
        
        await run(
            "INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, datetime('now', '+7 days'))",
            [result.id, token]
        );
        
        res.status(201).json({
            user: {
                id: result.id,
                username,
                email,
                role: 'viewer'
            },
            token
        });
    } catch (error) {
        next(error);
    }
});

router.post('/login', [
    body('username').notEmpty(),
    body('password').notEmpty()
], async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const error = new Error('Validation failed');
            error.type = 'validation';
            error.errors = errors.array();
            throw error;
        }
        
        const { username, password } = req.body;
        
        const user = await get(
            'SELECT * FROM users WHERE username = ? OR email = ?',
            [username, username]
        );
        
        if (!user) {
            const error = new Error('Invalid credentials');
            error.type = 'unauthorized';
            throw error;
        }
        
        const isValid = await bcrypt.compare(password, user.password_hash);
        
        if (!isValid) {
            const error = new Error('Invalid credentials');
            error.type = 'unauthorized';
            throw error;
        }
        
        const token = generateToken(user.id);
        
        await run(
            "INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, datetime('now', '+7 days'))",
            [user.id, token]
        );
        
        res.json({
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            },
            token
        });
    } catch (error) {
        next(error);
    }
});

router.post('/logout', authenticate, async (req, res, next) => {
    try {
        await run('DELETE FROM sessions WHERE token = ?', [req.token]);
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        next(error);
    }
});

router.get('/me', authenticate, (req, res) => {
    res.json({ user: req.user });
});

export default router;