/** Public, read-only content queries for page loaders. */
import { db, ensureDatabase } from '@/lib/db.server';
import { whatsappUrl } from '@/lib/contact-links';
import { SUPPORT_PORTAL_URL, WHATSAPP_PHONE } from '@/data/support-config';

type Row = Record<string, unknown> & { id: string };

type Scope = { solution?: string; examples?: boolean };

const query = async <T extends Row>(sql: string, params: unknown[] = []): Promise<T[]> => {
	await ensureDatabase();

	return (await db().query(sql, params)).rows as T[];
};

export const getSiteSettings = async <T extends Row>(): Promise<T | null> =>
	(await query<T>('SELECT * FROM site_settings LIMIT 1'))[0] ?? null;

export const listSolutions = <T extends Row>() => query<T>('SELECT * FROM solutions ORDER BY sort, created');

export type SharedSettings = {
	gaId: string;
	gtmId: string;
	googleVerification: string;
	footerLine1: string;
	footerLine2: string;
	/** E-mail de contato codificado (ver `encodeEmail`); decodificado só no navegador. */
	contactEmailEnc: string;
	contactPhone: string;
	whatsappUrl: string;
	clientAreaUrl: string;
};

/** Base64 invertido: evita que o endereço apareça em texto puro no HTML e no JSON da página. */
const encodeEmail = (email: string): string => [...Buffer.from(email, 'utf8').toString('base64')].reverse().join('');

let sharedCache: { at: number; value: SharedSettings } | undefined;

/** Dados usados em todas as páginas (Google e rodapé); guardados por 60 s para não pesar no banco. */
export const getSharedSettings = async (): Promise<SharedSettings> => {
	if (sharedCache && Date.now() - sharedCache.at < 60_000) {
		return sharedCache.value;
	}

	const row = (
		await query<Row>(
			'SELECT ga_measurement_id, gtm_container_id, google_site_verification, footer_tagline_1, footer_tagline_2, contact_email, contact_phone, whatsapp_url, client_area_url FROM site_settings LIMIT 1',
		).catch(() => [])
	)[0];
	const value: SharedSettings = {
		gaId: String(row?.ga_measurement_id ?? ''),
		gtmId: String(row?.gtm_container_id ?? ''),
		googleVerification: String(row?.google_site_verification ?? ''),
		footerLine1: String(row?.footer_tagline_1 ?? ''),
		footerLine2: String(row?.footer_tagline_2 ?? ''),
		contactEmailEnc: encodeEmail(String(row?.contact_email ?? '').trim()),
		contactPhone: String(row?.contact_phone ?? ''),
		whatsappUrl: String(row?.whatsapp_url ?? '') || whatsappUrl({ phone: WHATSAPP_PHONE }),
		clientAreaUrl: String(row?.client_area_url ?? '') || SUPPORT_PORTAL_URL,
	};

	sharedCache = { at: Date.now(), value };

	return value;
};

export const getSolutionBySlug = async <T extends Row>(slug: string): Promise<T | null> =>
	(await query<T>('SELECT * FROM solutions WHERE slug = $1', [slug]))[0] ?? null;

const listScoped = <T extends Row>(table: 'experience_proofs' | 'faqs', { solution, examples = false }: Scope) =>
	query<T>(
		`SELECT * FROM ${table}
		 WHERE ($1::text IS NULL OR solution = $1) AND ($2::boolean OR NOT is_example)
		 ORDER BY sort, created`,
		[solution ?? null, examples],
	);

export const getProofBySlug = async <T extends Row>(slug: string): Promise<T | null> =>
	(await query<T>("SELECT * FROM experience_proofs WHERE slug = $1 AND slug <> '' AND NOT is_example", [slug]))[0] ?? null;

export const listProofs = <T extends Row>(scope: Scope = {}) => listScoped<T>('experience_proofs', scope);

export const listFaqs = <T extends Row>(scope: Scope = {}) => listScoped<T>('faqs', scope);

const listSorted = <T extends Row>(table: 'clients' | 'partners' | 'press' | 'videos') =>
	query<T>(`SELECT * FROM ${table} ORDER BY sort, created`);

export const listClients = <T extends Row>() => listSorted<T>('clients');

export const listPartners = <T extends Row>() => listSorted<T>('partners');

export const listPress = <T extends Row>() => listSorted<T>('press');

export const listVideos = <T extends Row>() => listSorted<T>('videos');