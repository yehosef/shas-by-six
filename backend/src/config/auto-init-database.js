import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import sqlite3 from 'sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.resolve(__dirname, '../../db/shas_by_six.db');

function isDatabaseValid() {
    if (!fs.existsSync(DB_PATH)) {
        return false;
    }

    const stats = fs.statSync(DB_PATH);
    if (stats.size === 0) {
        return false;
    }

    // Check if database has masechtot table with data
    return new Promise((resolve) => {
        const db = new sqlite3.Database(DB_PATH);
        db.get('SELECT COUNT(*) as count FROM masechtot', (err, row) => {
            db.close();
            if (err || !row || row.count === 0) {
                resolve(false);
            } else {
                resolve(true);
            }
        });
    });
}

export async function ensureDatabaseExists() {
    const isValid = await isDatabaseValid();

    if (isValid) {
        console.log(`[${new Date().toISOString()}] Database exists and is valid at ${DB_PATH}`);
        return;
    }

    console.log(`[${new Date().toISOString()}] Database not found or invalid. Starting initialization...`);

    const startTime = Date.now();

    // Run init
    console.log(`[${new Date().toISOString()}] Running db:init...`);
    execSync('npm run db:init', {
        cwd: path.resolve(__dirname, '../..'),
        stdio: 'inherit'
    });

    // Run seed
    console.log(`[${new Date().toISOString()}] Running db:seed...`);
    execSync('npm run db:seed', {
        cwd: path.resolve(__dirname, '../..'),
        stdio: 'inherit'
    });

    // Run import
    console.log(`[${new Date().toISOString()}] Running import:data...`);
    execSync('npm run import:data', {
        cwd: path.resolve(__dirname, '../..'),
        stdio: 'inherit'
    });

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`[${new Date().toISOString()}] Database initialization complete in ${duration}s`);
}
