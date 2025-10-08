import express from 'express';
import sefariaService from '../services/sefariaService.js';
import { optionalAuth, authorize, authenticate } from '../middleware/auth.js';
import { run, get } from '../config/database.js';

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

router.post('/import/:masechetId', authenticate, authorize('admin'), async (req, res, next) => {
    try {
        const { masechetId } = req.params;
        
        const masechet = await get(
            'SELECT * FROM masechtot WHERE id = ?',
            [masechetId]
        );
        
        if (!masechet) {
            const error = new Error('Masechet not found');
            error.type = 'notfound';
            throw error;
        }
        
        const indexData = await sefariaService.getMasechetIndex(masechet.name_english);
        
        let importedCount = 0;
        
        for (let daf = 2; daf <= masechet.total_amudim / 2 + 1; daf++) {
            for (const side of ['a', 'b']) {
                try {
                    const content = await sefariaService.getAmudContent(
                        masechet.name_english,
                        daf,
                        side
                    );
                    
                    const gemaraText = Array.isArray(content.gemara.he) 
                        ? content.gemara.he.join('\n') 
                        : content.gemara.he;
                    
                    const rashiText = content.rashi && Array.isArray(content.rashi.he)
                        ? content.rashi.he.join('\n')
                        : content.rashi?.he || null;
                    
                    const tosfosText = content.tosfos && Array.isArray(content.tosfos.he)
                        ? content.tosfos.he.join('\n')
                        : content.tosfos?.he || null;
                    
                    await run(
                        `INSERT OR REPLACE INTO amudim 
                        (masechet_id, daf_number, amud_side, gemara_text, rashi_text, tosfos_text, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
                        [masechetId, daf, side, gemaraText, rashiText, tosfosText]
                    );
                    
                    importedCount++;
                } catch (error) {
                    console.error(`Failed to import ${masechet.name_english} ${daf}${side}:`, error.message);
                }
            }
        }
        
        res.json({
            message: `Imported ${importedCount} amudim for ${masechet.name_english}`,
            masechet: masechet.name_english,
            imported: importedCount
        });
    } catch (error) {
        next(error);
    }
});

export default router;