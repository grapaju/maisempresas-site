/**
 * The Express app React Router runs in, and the realtime server next to it.
 *
 * `server.ts` loads this module through Vite in development and from the
 * server build in production, so everything that should reload with the
 * app's code is imported from here, not from `server.ts`.
 */
import { createRequestHandler } from '@react-router/express';
import { timingSafeEqual } from 'node:crypto';
import express from 'express';
import { isStaging } from '@/lib/site-env.server';
import { createRealtimeServer } from '@/lib/realtime.server';
import { realtime as realtimeDefinition } from '@/realtime/handler.server';
import { api, uploads } from './api';

export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', true);

// Homologação: nunca indexar, e, se STAGING_BASIC_AUTH_USER/PASSWORD estiverem definidos, exigir login básico.
// Nada disso liga em produção (SITE_ENV diferente de "staging").
if (isStaging()) {
	const authUser = process.env.STAGING_BASIC_AUTH_USER ?? '';
	const authPassword = process.env.STAGING_BASIC_AUTH_PASSWORD ?? '';
	const sameSecret = (received: string, expected: string) => {
		const a = Buffer.from(received);
		const b = Buffer.from(expected);

		return a.length === b.length && timingSafeEqual(a, b);
	};

	app.use((request, response, next) => {
		response.setHeader('X-Robots-Tag', 'noindex, nofollow');

		if (!authUser || !authPassword || request.path === '/api/health') {
			next();

			return;
		}

		const [scheme, encoded = ''] = (request.headers.authorization ?? '').split(' ');
		const credentials = Buffer.from(encoded, 'base64').toString();
		const separator = credentials.indexOf(':');

		if (
			scheme.toLowerCase() === 'basic'
			&& separator > -1
			&& sameSecret(credentials.slice(0, separator), authUser)
			&& sameSecret(credentials.slice(separator + 1), authPassword)
		) {
			next();

			return;
		}

		response.setHeader('WWW-Authenticate', 'Basic realm="Homologacao", charset="UTF-8"');
		response.status(401).type('text/plain').send('Autenticação necessária.');
	});
}
// Redirecionamento 301 do domínio antigo. Só liga quando as duas variáveis estão definidas.
const legacyHosts = (process.env.LEGACY_HOSTS ?? '').split(',').map((host) => host.trim().toLowerCase()).filter(Boolean);
const canonicalOrigin = (process.env.CANONICAL_ORIGIN ?? '').replace(/\/$/, '');

app.use((request, response, next) => {
	if (canonicalOrigin && legacyHosts.includes(request.hostname.toLowerCase())) {
		response.redirect(301, `${canonicalOrigin}${request.originalUrl}`);

		return;
	}

	next();
});
app.use('/uploads', uploads);
app.use('/api', (request, response, next) => {
	// Only the database-backed endpoints are handled here; other /api paths fall through to React Router.
	if (/^\/(auth|collections|media|metrics|users)(\/|$)/.test(request.path)) {
		api(request, response, next);
	} else {
		next();
	}
});
app.use(
	createRequestHandler({
		build: () => import('virtual:react-router/server-build'),
		mode: process.env.NODE_ENV,
	}),
);

export const realtime = createRealtimeServer({ definition: realtimeDefinition });
