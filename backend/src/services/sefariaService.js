import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const SEFARIA_API_URL = process.env.SEFARIA_API_URL || 'https://www.sefaria.org/api';

export const sefariaService = {
    async getText(ref) {
        try {
            const response = await axios.get(`${SEFARIA_API_URL}/texts/${ref}`, {
                params: {
                    commentary: 0,
                    context: 0,
                    pad: 0
                }
            });
            return response.data;
        } catch (error) {
            console.error(`Error fetching text for ${ref}:`, error.message);
            throw error;
        }
    },
    
    async getTextWithCommentary(ref) {
        try {
            const response = await axios.get(`${SEFARIA_API_URL}/texts/${ref}`, {
                params: {
                    commentary: 1,
                    context: 0,
                    pad: 0
                }
            });
            return response.data;
        } catch (error) {
            console.error(`Error fetching text with commentary for ${ref}:`, error.message);
            throw error;
        }
    },
    
    async getRashi(ref) {
        try {
            const rashiRef = `Rashi on ${ref}`;
            const response = await axios.get(`${SEFARIA_API_URL}/texts/${rashiRef}`, {
                params: {
                    commentary: 0,
                    context: 0,
                    pad: 0
                }
            });
            return response.data;
        } catch (error) {
            console.error(`Error fetching Rashi for ${ref}:`, error.message);
            return null;
        }
    },
    
    async getTosfos(ref) {
        try {
            const tosfosRef = `Tosafot on ${ref}`;
            const response = await axios.get(`${SEFARIA_API_URL}/texts/${tosfosRef}`, {
                params: {
                    commentary: 0,
                    context: 0,
                    pad: 0
                }
            });
            return response.data;
        } catch (error) {
            console.error(`Error fetching Tosfos for ${ref}:`, error.message);
            return null;
        }
    },
    
    async getAmudContent(masechetName, daf, side) {
        const ref = `${masechetName}.${daf}${side}`;
        
        try {
            const [gemaraData, rashiData, tosfosData] = await Promise.all([
                this.getText(ref),
                this.getRashi(ref),
                this.getTosfos(ref)
            ]);
            
            return {
                gemara: {
                    text: gemaraData.text,
                    he: gemaraData.he,
                    ref: gemaraData.ref
                },
                rashi: rashiData ? {
                    text: rashiData.text,
                    he: rashiData.he,
                    ref: rashiData.ref
                } : null,
                tosfos: tosfosData ? {
                    text: tosfosData.text,
                    he: tosfosData.he,
                    ref: tosfosData.ref
                } : null
            };
        } catch (error) {
            console.error(`Error fetching amud content for ${ref}:`, error.message);
            throw error;
        }
    },
    
    async getMasechetIndex(masechetName) {
        try {
            const response = await axios.get(`${SEFARIA_API_URL}/index/${masechetName}`);
            return response.data;
        } catch (error) {
            console.error(`Error fetching index for ${masechetName}:`, error.message);
            throw error;
        }
    },
    
    formatHebrewRef(masechetName, daf, side) {
        const hebrewSide = side === 'a' ? '.' : ':';
        return `${masechetName} ${daf}${hebrewSide}`;
    }
};

export default sefariaService;