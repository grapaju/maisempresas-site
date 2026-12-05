import type { Route } from './+types/sitemap.xml';
import { siteOrigin } from '@/lib/site-origin.server';
import { SOLUTION_SLUGS, solutionPath } from '@/data/site-links';
import { PRIVACY_PATH } from '@/data/privacy-policy';
import { listProofs, listSolutions } from '@/lib/content.server';

type SitemapEntry = {
	path: string;
	lastmod?: string;
};

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function toLoc(origin: string, path: string): string {
	return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

function serializeSitemap(origin: string, entries: SitemapEntry[]): string {
	const urls = entries
		.map(entry => {
			const loc = escapeXml(toLoc(origin, entry.path));
			const lastmod = entry.lastmod
				? `\n\t\t<lastmod>${escapeXml(entry.lastmod)}</lastmod>`
				: '';

			return `\t<url>\n\t\t<loc>${loc}</loc>${lastmod}\n\t</url>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/**
 * Public dynamic URLs (blog posts, PDPs, articles).
 * Return `{ path, lastmod }` in the same change that adds a collection.
 * Return `[]` only while the site has no public records; clear those URLs
 * again in the same change that removes the collection.
 */
async function getDynamicEntries(): Promise<SitemapEntry[]> {
	const solutions = await listSolutions<Record<string, unknown> & { id: string }>().catch(() => []);

	const proofs = await listProofs<Record<string, unknown> & { id: string }>().catch(() => []);
	const lastmod = (value: unknown) => (value ? new Date(String(value)).toISOString().slice(0, 10) : undefined);

	return [
		...solutions.map(s => ({ path: `/solucoes/${String(s.slug)}`, lastmod: lastmod(s.updated) })),
		...proofs.filter(p => p.slug).map(p => ({ path: `/cases/${String(p.slug)}`, lastmod: lastmod(p.updated) })),
	];
}

export async function loader({ request }: Route.LoaderArgs) {
	const origin = siteOrigin(request);
	const dynamic = await getDynamicEntries();
	const entries: SitemapEntry[] = [
		{ path: '/' },
		{ path: '/cases' },
		{ path: '/midia' },
		{ path: PRIVACY_PATH },
		...(dynamic.length ? dynamic : Object.values(SOLUTION_SLUGS).map(slug => ({ path: solutionPath(slug) }))),
	];

	return new Response(serializeSitemap(origin, entries), {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
