import { redirect } from '@sveltejs/kit';
import { env } from './lib/server/env';
import { getUserFromSession, invalidateExpiredSessions } from './lib/server/auth';

export const handle = async ({ event, resolve }) => {
	const pathname = event.url.pathname;
	const publicPath =
		pathname === '/login' ||
		pathname === '/register' ||
		pathname === '/health' ||
		pathname === '/ready' ||
		pathname.startsWith('/_app/') ||
		pathname.startsWith('/favicon');

	const sessionCookie = event.cookies.get('session');
	event.locals.user = await getUserFromSession(sessionCookie);

	if (!publicPath && !event.locals.user) {
		if (pathname.startsWith('/tasks')) {
			redirect(303, `/login?redirect=${encodeURIComponent(pathname + event.url.search)}`);
		}
		if (pathname === '/') {
			redirect(303, '/login?redirect=%2Ftasks');
		}
	}

	await invalidateExpiredSessions();

	const response = await resolve(event);
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	response.headers.set(
		'Content-Security-Policy',
		"default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'"
	);
	if (env.NODE_ENV === 'production') {
		response.headers.set(
			'Strict-Transport-Security',
			'max-age=31536000; includeSubDomains; preload'
		);
	}
	response.headers.set('Cache-Control', 'no-store');
	return response;
};
