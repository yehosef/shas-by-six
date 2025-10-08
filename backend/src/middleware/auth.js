import jwt from 'jsonwebtoken';
import { get } from '../config/database.js';

export const authenticate = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
            const error = new Error('No token provided');
            error.type = 'unauthorized';
            throw error;
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        const session = await get(
            'SELECT * FROM sessions WHERE token = ? AND expires_at > datetime("now")',
            [token]
        );
        
        if (!session) {
            const error = new Error('Invalid or expired session');
            error.type = 'unauthorized';
            throw error;
        }
        
        const user = await get('SELECT id, username, email, role FROM users WHERE id = ?', [decoded.userId]);
        
        if (!user) {
            const error = new Error('User not found');
            error.type = 'unauthorized';
            throw error;
        }
        
        req.user = user;
        req.token = token;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            error.type = 'unauthorized';
        }
        next(error);
    }
};

export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            const error = new Error('Authentication required');
            error.type = 'unauthorized';
            return next(error);
        }
        
        if (!roles.includes(req.user.role)) {
            const error = new Error('Insufficient permissions');
            error.type = 'forbidden';
            return next(error);
        }
        
        next();
    };
};

export const optionalAuth = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
            req.user = null;
            return next();
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        const session = await get(
            'SELECT * FROM sessions WHERE token = ? AND expires_at > datetime("now")',
            [token]
        );
        
        if (!session) {
            req.user = null;
            return next();
        }
        
        const user = await get('SELECT id, username, email, role FROM users WHERE id = ?', [decoded.userId]);
        
        req.user = user || null;
        req.token = token;
        next();
    } catch (error) {
        req.user = null;
        next();
    }
};