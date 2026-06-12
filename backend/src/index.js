import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import masechetRoutes from './routes/masechtot.js';
import amudimRoutes from './routes/amudim.js';
import sectionsRoutes from './routes/sections.js';
import progressRoutes from './routes/progress.js';
import sefariaRoutes from './routes/sefaria.js';
import adminRoutes from './routes/admin.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Render terminates TLS at its proxy; trust it so req.ip is the visitor, not the proxy
app.set('trust proxy', 1);

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500
});

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { error: 'Too many login attempts, try again later' }
});

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use('/api', limiter);
app.use('/api/auth/login', loginLimiter);

// Clean up expired sessions on startup and every hour
import { run as dbRun, get as dbGet } from './config/database.js';
const cleanupSessions = () => {
    dbRun("DELETE FROM sessions WHERE expires_at < datetime('now')")
        .catch(err => console.error('Session cleanup failed:', err.message));
};
cleanupSessions();
setInterval(cleanupSessions, 60 * 60 * 1000);

// Log DB health on startup
dbGet('SELECT COUNT(*) as amudim FROM amudim')
    .then(row => console.log(`DB loaded: ${row.amudim} amudim`))
    .catch(err => console.error('DB health check failed:', err.message));

app.use('/api/auth', authRoutes);
app.use('/api/masechtot', masechetRoutes);
app.use('/api/amudim', amudimRoutes);
app.use('/api/sections', sectionsRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/sefaria', sefariaRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files from frontend dist in production
if (process.env.NODE_ENV === 'production') {
    const frontendPath = path.join(__dirname, '../../frontend/dist');
    app.use(express.static(frontendPath));

    // Handle SPA routing - serve index.html for all non-API routes
    app.get('*', (req, res) => {
        if (req.path.startsWith('/api/')) {
            return res.status(404).json({ error: 'Not Found' });
        }
        res.sendFile(path.join(frontendPath, 'index.html'));
    });
}

app.use(errorHandler);

// Catch unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    process.exit(1);
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});