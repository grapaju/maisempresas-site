/**
 * JSON API backed by PostgreSQL, mounted at `/api/auth` and `/api/collections`.
 * Public visitors read the site content and send contacts and page-view
 * metrics; everything else needs an admin token (`Authorization: Bearer`).
 */
import type { NextFunction, Request, Response } from 'express';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { RateLimiterMemory } from 'rate-limiter-flexible';
import { createToken, hashPassword, verifyPassword, verifyToken } from '@/lib/auth.server';
import { db, ensureDatabase, newId } from '@/lib/db.server';

type ColumnType = 'text' | 'int' | 'bool' | 'json' | 'file';

declare global {
	// eslint-disable-next-line @typescript-eslint/no-namespace
	namespace Express {
		interface Request {
			/** Id do usuário logado, preenchido por requireAdmin e requireUser. */
			userId?: string;
		}
	}
}

type Collection = {
	columns: Record<string, ColumnType>;
	required: string[];
	/** Anyone may read the records. */
	publicRead: boolean;
	/** Anyone may create a record; otherwise admin only. */
	publicCreate: boolean;
};

const SOLUTION_OPTIONS = ['MAIS Tecnologia', 'MAIS Wi-Fi', 'MAIS GuIAr', 'Soluções integradas'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_MEDIA_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 300 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const MEDIA_TYPES: Record<string, string> = {
	...IMAGE_TYPES,
	'image/svg+xml': '.svg',
	'video/mp4': '.mp4',
	'video/webm': '.webm',
};

export const uploadDirectory = path.resolve(process.env.UPLOAD_DIR ?? path.join(process.cwd(), 'uploads'));

const text = (names: string[]) => Object.fromEntries(names.map((name) => [name, 'text' as const]));

const COLLECTIONS: Record<string, Collection> = {
	site_settings: {
		columns: {
			...text([
				'hero_eyebrow', 'hero_title', 'hero_title_em', 'hero_title_end', 'hero_subtitle', 'hero_cta', 'hero_image',
				'hero_image_alt', 'hero_caption_title', 'hero_caption_em', 'about_lead', 'about_link',
				'purpose_line', 'purpose_strong', 'audiences_title', 'audiences_title_em', 'audiences_intro',
				'footer_tagline_1', 'footer_tagline_2', 'seo_title', 'seo_description', 'seo_image',
				'model_title', 'model_text', 'client_area_url', 'whatsapp_url',
				'model_image', 'google_site_verification', 'ga_measurement_id', 'gtm_container_id', 'contact_email', 'contact_phone',
			]),
			about_body: 'json',
			audiences: 'json',
			stats: 'json',
			model_figures: 'json',
		},
		required: [],
		publicRead: true,
		publicCreate: false,
	},
	solutions: {
		columns: {
			...text(['slug', 'number', 'name', 'logo', 'tagline', 'description', 'detail', 'cta_text', 'cta_link', 'seo_title', 'seo_description']),
			items: 'json',
			sort: 'int',
		},
		required: ['slug', 'name'],
		publicRead: true,
		publicCreate: false,
	},
	experience_proofs: {
		columns: {
			...text(['title', 'description', 'solution', 'client', 'segment', 'highlight', 'quote', 'quote_short', 'quote_author', 'quote_role', 'slug', 'challenge', 'approach', 'result']),
			metrics: 'json',
			image: 'file',
			sort: 'int',
			is_example: 'bool',
			featured: 'bool',
		},
		required: ['title'],
		publicRead: true,
		publicCreate: false,
	},
	clients: {
		columns: { ...text(['name', 'logo']), sort: 'int' },
		required: ['name'],
		publicRead: true,
		publicCreate: false,
	},
	partners: {
		columns: { ...text(['name', 'logo', 'kind', 'link']), sort: 'int' },
		required: ['name'],
		publicRead: true,
		publicCreate: false,
	},
	press: {
		columns: { ...text(['outlet', 'title', 'url', 'image', 'published_at']), sort: 'int' },
		required: ['outlet', 'title'],
		publicRead: true,
		publicCreate: false,
	},
	videos: {
		columns: { ...text(['title', 'url']), sort: 'int' },
		required: ['title', 'url'],
		publicRead: true,
		publicCreate: false,
	},
	faqs: {
		columns: { ...text(['question', 'answer', 'solution']), sort: 'int', is_example: 'bool' },
		required: ['question', 'answer'],
		publicRead: true,
		publicCreate: false,
	},
	metrics_events: {
		columns: text(['type', 'path', 'solution', 'label', 'session_id', 'referrer', 'utm_source', 'utm_medium', 'utm_campaign', 'device']),
		required: [],
		publicRead: false,
		publicCreate: true,
	},
	contacts: {
		columns: { ...text(['name', 'company', 'email', 'phone', 'solution', 'message', 'consent_text']), consent: 'bool' },
		required: ['name', 'company', 'email', 'solution', 'message'],
		publicRead: false,
		publicCreate: true,
	},
};

const MAX_LENGTH = 5000;

class HttpError extends Error {
	status: number;

	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}

const loginLimiter = new RateLimiterMemory({ points: 10, duration: 5 * 60 });
const publicWriteLimiter = new RateLimiterMemory({ points: 30, duration: 60 });
const contactLimiter = new RateLimiterMemory({ points: 5, duration: 10 * 60 });

/** Campo oculto do formulário: só robôs o preenchem (ver HONEYPOT_FIELD em use-form-submission.ts). */
const HONEYPOT_FIELD = 'company_website';

const CONTACT_LIMITS: Record<string, number> = { name: 150, company: 150, email: 254, phone: 30, solution: 60, message: 5000, consent_text: 600 };
const SINGLE_LINE_FIELDS = ['name', 'company', 'email', 'phone', 'solution', 'consent_text'];
const PHONE_PATTERN = /^\+?[\d\s().-]{8,30}$/;
// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Remove caracteres de controle (e quebras de linha nos campos de uma linha só, contra injeção de cabeçalho de e-mail). */
const sanitizeContact = (values: Record<string, unknown>) => {
	for (const field of Object.keys(CONTACT_LIMITS)) {
		if (typeof values[field] !== 'string') {
			continue;
		}

		let value = (values[field] as string).replace(CONTROL_CHARACTERS, '');

		if (SINGLE_LINE_FIELDS.includes(field)) {
			value = value.replace(/\s+/g, ' ');
		}

		if (field === 'name' || field === 'company') {
			value = value.replace(/[<>]/g, '');
		}

		values[field] = value.trim();
	}
};

const allowedOrigins = (request: Request): Set<string> => {
	const extra = [process.env.CANONICAL_ORIGIN, ...(process.env.ALLOWED_ORIGINS ?? '').split(',')]
		.map((origin) => (origin ?? '').trim().replace(/\/$/, ''))
		.filter(Boolean);
	const host = request.get('x-forwarded-host') ?? request.get('host') ?? '';

	return new Set([...extra, `https://${host}`, `http://${host}`]);
};

/** Proteção CSRF: um POST/PATCH/DELETE vindo de um navegador precisa ter o mesmo Origin do site (a API usa token Bearer, sem cookies). */
const requireSameOrigin = (request: Request, _response: Response, next: NextFunction) => {
	const origin = request.get('origin');

	if (['GET', 'HEAD', 'OPTIONS'].includes(request.method) || !origin || allowedOrigins(request).has(origin.replace(/\/$/, ''))) {
		next();

		return;
	}

	next(new HttpError(403, 'Forbidden'));
};

const limit = (limiter: RateLimiterMemory) => async (request: Request, _response: Response, next: NextFunction) => {
	try {
		await limiter.consume(request.ip ?? 'unknown');
		next();
	} catch {
		next(new HttpError(429, 'Too many requests'));
	}
};

const requireAdmin = async (request: Request, _response: Response, next: NextFunction) => {
	try {
		const token = request.headers.authorization?.replace(/^Bearer\s+/i, '');
		const payload = verifyToken(token);

		if (!payload) {
			next(new HttpError(401, 'Admin access required'));

			return;
		}

		// O papel vem do banco: excluir ou rebaixar um usuário vale na hora, mesmo com o token ainda válido.
		const row = (await db().query('SELECT role FROM users WHERE id = $1', [payload.sub])).rows[0];

		request.userId = payload.sub;
		next(row?.role === 'admin' ? undefined : new HttpError(row ? 403 : 401, 'Admin access required'));
	} catch (error) {
		next(error);
	}
};

const requireUser = async (request: Request, _response: Response, next: NextFunction) => {
	try {
		const payload = verifyToken(request.headers.authorization?.replace(/^Bearer\s+/i, ''));
		const exists = payload && (await db().query('SELECT 1 FROM users WHERE id = $1', [payload.sub])).rowCount;

		request.userId = payload?.sub;
		next(exists ? undefined : new HttpError(401, 'Login required'));
	} catch (error) {
		next(error);
	}
};

const getCollection = (name: string | string[] | undefined): Collection => {
	const collection = typeof name === 'string' ? COLLECTIONS[name] : undefined;

	if (!collection) {
		throw new HttpError(404, 'Collection not found');
	}

	return collection;
};

const coerce = (type: ColumnType, value: unknown): unknown => {
	switch (type) {
		case 'int': {
			const number = Number(value);

			if (!Number.isInteger(number)) {
				throw new HttpError(400, 'Invalid number');
			}

			return number;
		}
		case 'bool':
			return value === true || value === 'true';
		case 'json': {
			const parsed = typeof value === 'string' ? JSON.parse(value) : value;

			return JSON.stringify(parsed ?? []);
		}
		default: {
			const string = value == null ? '' : String(value);

			if (string.length > MAX_LENGTH) {
				throw new HttpError(400, 'Value too long');
			}

			return string;
		}
	}
};

const validate = (name: string, collection: Collection, values: Record<string, unknown>, partial: boolean) => {
	for (const field of collection.required) {
		if (!partial || field in values) {
			if (!String(values[field] ?? '').trim()) {
				throw new HttpError(400, `${field} is required`);
			}
		}
	}

	if (name === 'contacts') {
		if (!partial && values.consent !== true) {
			throw new HttpError(400, 'consent is required');
		}

		for (const [field, max] of Object.entries(CONTACT_LIMITS)) {
			if (typeof values[field] === 'string' && values[field].length > max) {
				throw new HttpError(400, `${field} is too long`);
			}
		}

		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(values.email)) || /[<>,;"]/.test(String(values.email))) {
			throw new HttpError(400, 'Invalid email');
		}

		if (values.phone && !PHONE_PATTERN.test(String(values.phone))) {
			throw new HttpError(400, 'Invalid phone');
		}
		if (!SOLUTION_OPTIONS.includes(String(values.solution))) {
			throw new HttpError(400, 'Invalid solution');
		}
	}
};

const pickValues = (collection: Collection, body: Record<string, unknown>) => {
	const values: Record<string, unknown> = {};

	for (const [column, type] of Object.entries(collection.columns)) {
		if (type !== 'file' && column in body) {
			values[column] = coerce(type, body[column]);
		}
	}

	return values;
};

const upload = multer({
	storage: multer.memoryStorage(),
	limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
	fileFilter: (_request, file, callback) => callback(null, file.mimetype in IMAGE_TYPES),
});

const saveImage = async (file: Express.Multer.File): Promise<string> => {
	const filename = `${newId()}${IMAGE_TYPES[file.mimetype]}`;

	await mkdir(uploadDirectory, { recursive: true });
	await writeFile(path.join(uploadDirectory, filename), file.buffer);

	return filename;
};

const removeImage = async (filename: unknown) => {
	if (typeof filename === 'string' && filename) {
		await unlink(path.join(uploadDirectory, path.basename(filename))).catch(() => {});
	}
};

const withBody = [express.json({ limit: '1mb' }), upload.single('image')];

const mediaUpload = multer({
	storage: multer.diskStorage({
		destination: (_request, _file, callback) => {
			mkdir(uploadDirectory, { recursive: true }).then(
				() => callback(null, uploadDirectory),
				(error: Error) => callback(error, uploadDirectory),
			);
		},
		filename: (_request, file, callback) => callback(null, `${newId()}${MEDIA_TYPES[file.mimetype]}`),
	}),
	limits: { fileSize: MAX_VIDEO_BYTES, files: 1 },
	fileFilter: (_request, file, callback) => callback(null, file.mimetype in MEDIA_TYPES),
});

export const api = express.Router();

api.use(requireSameOrigin);

api.use(async (_request, _response, next) => {
	try {
		await ensureDatabase();
		next();
	} catch (error) {
		next(error);
	}
});

api.post('/auth/login', limit(loginLimiter), express.json(), async (request, response) => {
	const { email, password } = request.body ?? {};

	if (typeof email !== 'string' || typeof password !== 'string') {
		throw new HttpError(400, 'Email and password are required');
	}

	const { rows } = await db().query('SELECT * FROM users WHERE email = lower($1)', [email.trim()]);
	const user = rows[0];

	if (!user || !(await verifyPassword(password, user.password_hash))) {
		throw new HttpError(400, 'Invalid credentials');
	}

	response.json({
		token: createToken(user),
		record: { id: user.id, email: user.email, name: user.name, role: user.role, collectionName: 'users' },
	});
});

// There is no mail service: the endpoint answers the same way for any address.
api.post('/auth/password-reset', limit(loginLimiter), (_request, response) => {
	response.status(204).end();
});

const MIN_PASSWORD = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PUBLIC_USER_COLUMNS = 'id, email, name, role, created';

const cleanUser = (body: Record<string, unknown>) => ({
	email: String(body.email ?? '').trim().toLowerCase(),
	name: String(body.name ?? '').trim().slice(0, 150),
	role: String(body.role ?? 'member'),
	password: typeof body.password === 'string' ? body.password : '',
});

const checkUser = (user: ReturnType<typeof cleanUser>, passwordRequired: boolean) => {
	if (!EMAIL_PATTERN.test(user.email)) {
		throw new HttpError(400, 'Informe um e-mail válido.');
	}

	if (!['member', 'admin'].includes(user.role)) {
		throw new HttpError(400, 'Perfil inválido.');
	}

	if ((passwordRequired || user.password) && user.password.length < MIN_PASSWORD) {
		throw new HttpError(400, `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`);
	}
};

const adminCount = async () => Number((await db().query(`SELECT count(*) FROM users WHERE role = 'admin'`)).rows[0].count);

api.post('/auth/change-password', limit(loginLimiter), requireUser, express.json(), async (request, response) => {
	const { currentPassword, newPassword } = request.body ?? {};
	const user = (await db().query('SELECT * FROM users WHERE id = $1', [request.userId])).rows[0];

	if (typeof currentPassword !== 'string' || !(await verifyPassword(currentPassword, user.password_hash))) {
		throw new HttpError(400, 'A senha atual está incorreta.');
	}

	if (typeof newPassword !== 'string' || newPassword.length < MIN_PASSWORD) {
		throw new HttpError(400, `A nova senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`);
	}

	await db().query('UPDATE users SET password_hash = $1, updated = now() WHERE id = $2', [
		await hashPassword(newPassword),
		user.id,
	]);
	response.status(204).end();
});

api.get('/users', requireAdmin, async (_request, response) => {
	response.json((await db().query(`SELECT ${PUBLIC_USER_COLUMNS} FROM users ORDER BY created`)).rows);
});

api.post('/users', requireAdmin, express.json(), async (request, response) => {
	const user = cleanUser(request.body ?? {});

	checkUser(user, true);

	const { rows } = await db()
		.query(
			`INSERT INTO users (id, email, password_hash, name, role) VALUES ($1, $2, $3, $4, $5) RETURNING ${PUBLIC_USER_COLUMNS}`,
			[newId(), user.email, await hashPassword(user.password), user.name, user.role],
		)
		.catch((error: { code?: string }) => {
			throw error.code === '23505' ? new HttpError(400, 'Já existe um usuário com esse e-mail.') : error;
		});

	response.status(201).json(rows[0]);
});

api.patch('/users/:id', requireAdmin, express.json(), async (request, response) => {
	const id = String(request.params.id);
	const previous = (await db().query('SELECT * FROM users WHERE id = $1', [id])).rows[0];

	if (!previous) {
		throw new HttpError(404, 'Usuário não encontrado.');
	}

	const user = cleanUser({ ...previous, ...request.body });

	checkUser(user, false);

	if (previous.role === 'admin' && user.role !== 'admin' && (await adminCount()) <= 1) {
		throw new HttpError(400, 'O sistema precisa de pelo menos um administrador.');
	}

	const hash = user.password ? await hashPassword(user.password) : previous.password_hash;
	const { rows } = await db()
		.query(
			`UPDATE users SET email = $1, name = $2, role = $3, password_hash = $4, updated = now()
			 WHERE id = $5 RETURNING ${PUBLIC_USER_COLUMNS}`,
			[user.email, user.name, user.role, hash, id],
		)
		.catch((error: { code?: string }) => {
			throw error.code === '23505' ? new HttpError(400, 'Já existe um usuário com esse e-mail.') : error;
		});

	response.json(rows[0]);
});

api.delete('/users/:id', requireAdmin, async (request, response) => {
	const id = String(request.params.id);

	if (id === request.userId) {
		throw new HttpError(400, 'Você não pode excluir o seu próprio usuário.');
	}

	const target = (await db().query('SELECT role FROM users WHERE id = $1', [id])).rows[0];

	if (!target) {
		throw new HttpError(404, 'Usuário não encontrado.');
	}

	if (target.role === 'admin' && (await adminCount()) <= 1) {
		throw new HttpError(400, 'O sistema precisa de pelo menos um administrador.');
	}

	await db().query('DELETE FROM users WHERE id = $1', [id]);
	response.status(204).end();
});

api.get(
	'/collections/:name/records',
	(request, response, next) => {
		if (getCollection(request.params.name).publicRead) {
			next();
		} else {
			requireAdmin(request, response, next);
		}
	},
	async (request, response) => {
		const name = String(request.params.name);
		const collection = getCollection(name);
		const sort = String(request.query.sort ?? '-created');
		const column = sort.replace(/^-/, '');

		if (!(column in collection.columns) && !['id', 'created', 'updated'].includes(column)) {
			throw new HttpError(400, 'Invalid sort');
		}

		const { rows } = await db().query(
			`SELECT * FROM ${name} ORDER BY "${column}" ${sort.startsWith('-') ? 'DESC' : 'ASC'}, id`,
		);

		response.json(rows);
	},
);

api.post('/media', requireAdmin, mediaUpload.single('file'), async (request, response) => {
	const file = request.file;

	if (!file) {
		throw new HttpError(400, 'Formato não aceito. Use JPG, PNG, WebP, SVG, MP4 ou WebM.');
	}

	const isVideo = file.mimetype.startsWith('video/');

	if (!isVideo && file.size > MAX_MEDIA_IMAGE_BYTES) {
		await unlink(file.path).catch(() => {});
		throw new HttpError(400, 'A imagem passa de 10 MB.');
	}

	response.status(201).json({
		url: `/uploads/${file.filename}`,
		kind: isVideo ? 'video' : 'image',
		name: file.originalname,
		size: file.size,
	});
});

api.get('/metrics/summary', requireAdmin, async (request, response) => {
	const days = Math.min(Math.max(Math.trunc(Number(request.query.days)) || 30, 1), 365);
	const since = 'now() - make_interval(days => $1::int)';
	const run = async (sql: string) => (await db().query(sql, [days])).rows;
	const source = `COALESCE(NULLIF(utm_source, ''), NULLIF(referrer, ''), 'Direto')`;

	const [totals, contacts, daily, pages, sources, devices, events, contactsBySolution] = await Promise.all([
		run(`SELECT count(*)::int AS views, count(DISTINCT NULLIF(session_id, ''))::int AS visitors
			 FROM metrics_events WHERE type = 'page_view' AND created >= ${since}`),
		run(`SELECT count(*)::int AS total FROM contacts WHERE created >= ${since}`),
		run(`SELECT to_char(d, 'YYYY-MM-DD') AS day, COALESCE(v.views, 0)::int AS views
			 FROM generate_series(current_date - ($1::int - 1), current_date, interval '1 day') d
			 LEFT JOIN (
				SELECT created::date AS day, count(*) AS views FROM metrics_events
				WHERE type = 'page_view' AND created >= current_date - ($1::int - 1) GROUP BY 1
			 ) v ON v.day = d::date ORDER BY d`),
		run(`SELECT split_part(path, '?', 1) AS path, count(*)::int AS views FROM metrics_events
			 WHERE type = 'page_view' AND created >= ${since} GROUP BY 1 ORDER BY 2 DESC LIMIT 10`),
		run(`SELECT source, count(*)::int AS visitors FROM (
				SELECT DISTINCT ON (session_id) ${source} AS source FROM metrics_events
				WHERE type = 'page_view' AND session_id <> '' AND created >= ${since} ORDER BY session_id, created
			 ) s GROUP BY 1 ORDER BY 2 DESC LIMIT 8`),
		run(`SELECT device, count(*)::int AS visitors FROM (
				SELECT DISTINCT ON (session_id) device FROM metrics_events
				WHERE type = 'page_view' AND session_id <> '' AND device <> '' AND created >= ${since} ORDER BY session_id, created
			 ) s GROUP BY 1 ORDER BY 2 DESC`),
		run(`SELECT type, label, count(*)::int AS total FROM metrics_events
			 WHERE type <> 'page_view' AND created >= ${since} GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 15`),
		run(`SELECT solution, count(*)::int AS total FROM contacts WHERE created >= ${since} GROUP BY 1 ORDER BY 2 DESC`),
	]);

	response.json({
		days,
		views: totals[0].views,
		visitors: totals[0].visitors,
		contacts: contacts[0].total,
		daily,
		pages,
		sources,
		devices,
		events,
		contactsBySolution,
	});
});

api.post(
	'/collections/:name/records',
	(request, response, next) => {
		const collection = getCollection(request.params.name);

		if (collection.publicCreate) {
			limit(publicWriteLimiter)(request, response, (error?: unknown) => {
				if (error || request.params.name !== 'contacts') {
					next(error);

					return;
				}

				limit(contactLimiter)(request, response, next);
			});
		} else {
			requireAdmin(request, response, next);
		}
	},
	...withBody,
	async (request, response) => {
		const name = String(request.params.name);
		const collection = getCollection(name);

		// Honeypot: um robô que preencheu o campo oculto recebe sucesso, mas nada é gravado.
		if (name === 'contacts' && String(request.body?.[HONEYPOT_FIELD] ?? '') !== '') {
			response.status(201).json({ id: newId() });

			return;
		}

		const values = pickValues(collection, request.body ?? {});

		if (name === 'contacts') {
			sanitizeContact(values);
		}

		validate(name, collection, values, false);

		if (name === 'contacts') {
			values.consent_at = new Date().toISOString();
		}
		if (request.file) {
			values.image = await saveImage(request.file);
		}

		values.id = newId();

		const columns = Object.keys(values);
		const { rows } = await db().query(
			`INSERT INTO ${name} (${columns.map((c) => `"${c}"`).join(', ')})
			 VALUES (${columns.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
			Object.values(values),
		).catch((error: { code?: string }) => {
			throw error.code === '23505' ? new HttpError(400, 'Value already exists') : error;
		});

		response.status(201).json(rows[0]);
	},
);

api.patch('/collections/:name/records/:id', requireAdmin, ...withBody, async (request, response) => {
	const name = String(request.params.name);
	const collection = getCollection(name);
	const values = pickValues(collection, request.body ?? {});

	if (name === 'contacts') {
		sanitizeContact(values);
	}

	validate(name, collection, values, true);

	const previous = (await db().query(`SELECT * FROM ${name} WHERE id = $1`, [request.params.id])).rows[0];

	if (!previous) {
		throw new HttpError(404, 'Record not found');
	}

	if (request.file) {
		values.image = await saveImage(request.file);
	}

	const columns = Object.keys(values);
	const assignments = [...columns.map((c, i) => `"${c}" = $${i + 1}`), 'updated = now()'];
	const { rows } = await db().query(
		`UPDATE ${name} SET ${assignments.join(', ')} WHERE id = $${columns.length + 1} RETURNING *`,
		[...Object.values(values), request.params.id],
	).catch((error: { code?: string }) => {
		throw error.code === '23505' ? new HttpError(400, 'Value already exists') : error;
	});

	if (request.file) {
		await removeImage(previous.image);
	}

	response.json(rows[0]);
});

api.delete('/collections/:name/records/:id', requireAdmin, async (request, response) => {
	const name = String(request.params.name);

	getCollection(name);

	const { rows } = await db().query(`DELETE FROM ${name} WHERE id = $1 RETURNING *`, [request.params.id]);

	if (!rows[0]) {
		throw new HttpError(404, 'Record not found');
	}

	await removeImage(rows[0].image);
	response.status(204).end();
});

api.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
	if (error instanceof HttpError) {
		response.status(error.status).json({ message: error.message });

		return;
	}

	if (error instanceof multer.MulterError) {
		response.status(400).json({ message: error.message });

		return;
	}

	// Body-parser errors (malformed JSON, payload too large) carry their own 4xx status.
	const status = (error as { status?: number }).status;

	if (status && status >= 400 && status < 500) {
		response.status(status).json({ message: 'Invalid request' });

		return;
	}

	console.error('[api] request failed', error);
	response.status(500).json({ message: 'Internal server error' });
});

export const uploads = express.static(uploadDirectory, {
	maxAge: '1h',
	index: false,
	setHeaders: (response) => {
		response.setHeader('X-Content-Type-Options', 'nosniff');
		// Impede que um SVG aberto diretamente execute scripts; em <img> não muda nada.
		response.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
	},
});
