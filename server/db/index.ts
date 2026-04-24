import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as schema from './schema.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure absolute path for database
const rawDbPath = process.env.SQLITE_PATH || 'proposals.sqlite';
const dbPath = path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(__dirname, '../../', rawDbPath);

console.log(`[DRIZZLE] Connecting to database at: ${dbPath}`);

const sqlite = new Database(dbPath);

// Optimized SQLite settings
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('synchronous = NORMAL');
sqlite.pragma('journal_size_limit = 2097152');
sqlite.pragma('wal_autocheckpoint = 1000');

export const db = drizzle(sqlite, { schema });

// Simple seeding check (Parity with old db.ts)
const seedIfNeeded = () => {
    try {
        const row = sqlite.prepare('SELECT count(*) as count FROM parametros').get() as { count: number };
        if (row.count === 0) {
            console.log('[DRIZZLE] Seeding default parameters...');
            sqlite.prepare(`
                INSERT INTO parametros (
                    id, maoDeObraDireta, custosDiretos, rateioDespesasFixas,
                    impostosServico, margemAlvoServico, impostosLocacao, 
                    margemAlvoLocacao, riscoPerdas, manutencaoGlobal, custoCapitalMensal, prazoContratoMeses
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run('global', 5000, 1000, 500, 0.16, 0.30, 0.06, 0.40, 0.02, 0.01, 0.015, 36);
        }
    } catch (e) {
        // Table might not exist yet if migrations haven't run, but we assume it exists in this legacy migration context
    }
};

seedIfNeeded();

export { sqlite };
