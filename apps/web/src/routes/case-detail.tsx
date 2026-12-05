import type { Route } from './+types/case-detail';
import { seo, siteOriginFrom } from '@/lib/seo';
import { getProofBySlug, listSolutions } from '@/lib/content.server';
import { SEGMENT_LABELS, proofImage, type Proof } from '@/data/content-types';
import type { SolutionRecord } from '@/data/site-defaults';

export async function loader({ params }: Route.LoaderArgs) {
	const proof = await getProofBySlug<Proof>(params.slug).catch(() => null);

	if (!proof) throw new Response('Case não encontrado', { status: 404 });

	const solutions = await listSolutions<SolutionRecord>().catch(() => [] as SolutionRecord[]);
	const solution = solutions.find((s) => s.id === proof.solution);

	return { proof, solution: solution ? { name: solution.name, slug: solution.slug } : null };
}

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
	const proof = loaderData?.proof;

	if (!proof) {
		return seo({ matches, location }, { title: 'Case não encontrado', description: 'Conheça os cases da Mais Empresas.', noindex: true });
	}

	const origin = siteOriginFrom(matches);

	return seo({ matches, location }, {
		title: `${proof.client || proof.title} | Cases | Mais Empresas`,
		description: proof.description || `Case ${proof.client || proof.title}, da Mais Empresas.`,
		image: proofImage(proof.image) || undefined,
		jsonLd: origin
			? {
					'@context': 'https://schema.org',
					'@type': 'BreadcrumbList',
					itemListElement: [
						{ '@type': 'ListItem', position: 1, name: 'Início', item: `${origin}/` },
						{ '@type': 'ListItem', position: 2, name: 'Cases', item: `${origin}/cases` },
						{ '@type': 'ListItem', position: 3, name: proof.client || proof.title, item: `${origin}/cases/${proof.slug}` },
					],
				}
			: undefined,
	});
}

const Block = ({ title, text }: { title: string; text: string }) =>
	text ? (
		<div className="case-block">
			<h2>{title}</h2>
			<p>{text}</p>
		</div>
	) : null;

export default function CaseDetailPage({ loaderData }: Route.ComponentProps) {
	const { proof, solution } = loaderData;
	const image = proofImage(proof.image);
	const tags = [solution?.name, SEGMENT_LABELS[proof.segment]].filter(Boolean).join(' · ');
	const metrics = (proof.metrics ?? []).filter((m) => m.value);

	return (
		<main className="solution-page case-page">
			<section className="detail-hero section-rail">
				<a href="/cases" className="back-link">Todos os cases</a>
				<div className="detail-heading">
					<div>
						{tags && <p className="eyebrow">{tags.toUpperCase()}</p>}
						<h1>{proof.title}</h1>
						{proof.description && <p className="detail-intro">{proof.description}</p>}
					</div>
					{image && (
						<div className="detail-logo">
							<img src={image} alt={proof.client || proof.title} />
						</div>
					)}
				</div>
			</section>

			{(proof.challenge || proof.approach || proof.result) && (
				<section className="section-rail sol-section tone-white">
					<div className="case-blocks">
						<Block title="Desafio" text={proof.challenge} />
						<Block title="Solução" text={proof.approach} />
						<Block title="Resultado" text={proof.result} />
					</div>
				</section>
			)}

			{metrics.length > 0 && (
				<section className="stats-band" aria-label="Números do projeto">
					{metrics.map((m) => (
						<div key={m.value + m.label}>
							<strong>{m.value}</strong>
							<span>{m.label}</span>
						</div>
					))}
				</section>
			)}

			{proof.quote && (
				<section className="section-rail sol-section tone-light">
					<blockquote className="case-quote big">
						<p>“{proof.quote}”</p>
						{(proof.quote_author || proof.quote_role) && (
							<footer>
								{proof.quote_author}
								{proof.quote_role ? ` — ${proof.quote_role}` : ''}
							</footer>
						)}
					</blockquote>
				</section>
			)}

			<section className="detail-cta section-rail">
				<div>
					<h2>Seu projeto pode ser o próximo.</h2>
				</div>
				<div className="support-actions">
					{solution && <a className="button secondary on-dark" href={`/solucoes/${solution.slug}`}>Conheça a {solution.name}</a>}
					<a className="button primary" href={solution ? `/?solucao=${solution.slug}#contato` : '/#contato'}>Falar com um especialista</a>
				</div>
			</section>
		</main>
	);
}
