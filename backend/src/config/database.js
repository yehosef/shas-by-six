import { createClient } from '@libsql/client';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const localDbPath = path.resolve(__dirname, '../../', process.env.DATABASE_PATH || './db/shas_by_six.db');

const useTurso = !!process.env.TURSO_DATABASE_URL;

if (!useTurso && process.env.NODE_ENV === 'production') {
    // The file DB on Render's ephemeral disk silently loses all user data on
    // every restart, and ships with the default admin password. Refuse to boot.
    throw new Error('Production requires TURSO_DATABASE_URL and TURSO_AUTH_TOKEN env vars');
}

const db = useTurso
    ? createClient({
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN,
        intMode: 'number'
    })
    : createClient({
        url: `file:${localDbPath}`,
        intMode: 'number'
    });

console.log(useTurso
    ? 'Connected to Turso database'
    : `Connected to local SQLite database: ${localDbPath}`);

if (!useTurso) {
    // Remote Turso (sqld) enforces foreign keys on its own; the pragma is per-connection for local files
    await db.execute('PRAGMA foreign_keys = ON');
}

// Rows come back as array-like objects; copy enumerable column props so
// res.json() and object spreads behave exactly like sqlite3's plain rows
const toPlainRow = (row) => (row === undefined ? undefined : { ...row });

// sqlite3 bound undefined as NULL; libsql throws on it
const toArgs = (params) => params.map((p) => (p === undefined ? null : p));

export const query = async (sql, params = []) => {
    const rs = await db.execute({ sql, args: toArgs(params) });
    return rs.rows.map(toPlainRow);
};

export const run = async (sql, params = []) => {
    const rs = await db.execute({ sql, args: toArgs(params) });
    return {
        id: rs.lastInsertRowid !== undefined ? Number(rs.lastInsertRowid) : undefined,
        changes: rs.rowsAffected
    };
};

export const get = async (sql, params = []) => {
    const rs = await db.execute({ sql, args: toArgs(params) });
    return toPlainRow(rs.rows[0]);
};

export default db;
