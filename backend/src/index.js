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
import { errorHandler } from './middleware/errorHandler.js';
import { ensureDatabaseExists } from './config/auto-init-database.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(limiter);

app.use('/api/auth', authRoutes);
app.use('/api/masechtot', masechetRoutes);
app.use('/api/amudim', amudimRoutes);
app.use('/api/sections', sectionsRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/sefaria', sefariaRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files from frontend dist in production
if (process.env.NODE_ENV === 'production') {
    const frontendPath = path.join(__dirname, '../../frontend/dist');
    app.use(express.static(frontendPath));

    // Handle SPA routing - serve index.html for all non-API routes
    app.get('*', (req, res) => {
        res.sendFile(path.join(frontendPath, 'index.html'));
    });
}

app.use(errorHandler);

// Start server with database initialization
async function startServer() {
    await ensureDatabaseExists();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

startServer();