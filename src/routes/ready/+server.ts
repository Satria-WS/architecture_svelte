import { json } from '@sveltejs/kit';
import { sqliteInstance } from '../../lib/server/db';

export function GET() {
	try {
		sqliteInstance.prepare('SELECT 1').get();
		return json({ status: 'ready' }, { headers: { 'Cache-Control': 'no-store' } });
	} catch {
		return json(
			{ status: 'unavailable' },
			{ status: 503, headers: { 'Cache-Control': 'no-store' } }
		);
	}
}
