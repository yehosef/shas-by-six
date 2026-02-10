import express from 'express';
import sefariaService from '../services/sefariaService.js';
import { optionalAuth } from '../middleware/auth.js';
import { get } from '../config/database.js';

const router = express.Router();

router.get('/text/:masechet/:daf/:side', optionalAuth, async (req, res, next) => {
    try {
        const { masechet, daf, side } = req.params;
        
        const masechetData = await get(
            'SELECT name_english FROM masechtot WHERE id = ?',
            [masechet]
        );
        
        if (!masechetData) {
            const error = new Error('Masechet not found');
            error.type = 'notfound';
            throw error;
        }
        
        const content = await sefariaService.getAmudContent(
            masechetData.name_english,
            daf,
            side
        );
        
        res.json(content);
    } catch (error) {
        next(error);
    }
});

// Note: Bulk import from Sefaria API is no longer needed.
// Text is served from local JSON files via textService.js.
// Use the populate-amudim.js script to create amud rows from JSON data.

export default router;