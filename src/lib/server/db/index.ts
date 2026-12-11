import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema.js';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { env } from '../env';

const databaseUrl = env.DATABASE_URL;
mkdirSync(dirname(databaseUrl), { recursive: true });
const sqlite = new Database(databaseUrl);

// Enable WAL mode for better concurrency
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });
export const dbInstance = db;
export const sqliteInstance = sqlite;
export { tasks, task } from './schema.js';

export default db;
