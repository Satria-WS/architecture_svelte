import dotenv from 'dotenv';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

dotenv.config();

async function backupDatabase() {
	const [{ env }, { sqliteInstance }, { default: Database }] = await Promise.all([
		import('../src/lib/server/env'),
		import('../src/lib/server/db'),
		import('better-sqlite3')
	]);

	if (env.DATABASE_URL === ':memory:') {
		throw new Error('Cannot create a file backup of an in-memory database');
	}

	const directory = resolve(process.argv[2] ?? 'backups');
	const stamp = new Date().toISOString().replace(/[:.]/g, '-');
	const destination = resolve(directory, `app-${stamp}.sqlite`);
	await mkdir(directory, { recursive: true });

	try {
		await sqliteInstance.backup(destination);
		const backup = new Database(destination);
		backup.pragma('journal_mode = DELETE');
		const [result] = backup.pragma('integrity_check') as Array<{ integrity_check: string }>;
		backup.close();
		if (result?.integrity_check !== 'ok') {
			throw new Error('SQLite integrity check failed for the generated backup');
		}
		console.log(`Verified database backup created at ${destination}`);
	} catch (error) {
		throw new Error('Database backup failed', { cause: error });
	}
}

backupDatabase().catch((error: unknown) => {
	console.error(error);
	process.exitCode = 1;
});
